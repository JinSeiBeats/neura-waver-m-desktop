import express from 'express';
import { JobQueue } from './job-queue.js';
import { registerHealthRoutes } from './health.js';
import { WebhookReporter } from './webhook-reporter.js';
import { WorkerLogger } from './logger.js';
import type { WorkerConfig, Job } from './types.js';

export function createWorkerServer(config: WorkerConfig, executeFn: (job: Job, signal: AbortSignal) => Promise<void>): { app: ReturnType<typeof express>; queue: JobQueue; logger: WorkerLogger; start: () => void } {
  const app = express();
  app.use(express.json());

  const maxConcurrent = config.maxConcurrent || 3;
  const phases = config.phases || ['plan', 'implement'];
  const logger = new WorkerLogger(config.logDir);
  const webhook = config.webhookUrl ? new WebhookReporter(config.webhookUrl, config.webhookSecret || config.secret) : null;

  const queue = new JobQueue(maxConcurrent, async (job, signal) => {
    logger.log(job.id, 'info', 'queue', `Starting job ${job.id} phase=${job.phase}`);
    webhook?.send({ type: 'execution_started', jobId: job.id, timestamp: new Date().toISOString() });

    try {
      await executeFn(job, signal);
      logger.log(job.id, 'info', 'queue', `Job ${job.id} completed`);
      webhook?.send({ type: 'execution_complete', jobId: job.id, timestamp: new Date().toISOString(), data: job.result as Record<string, unknown> });
    } catch (err) {
      logger.log(job.id, 'error', 'queue', `Job ${job.id} failed: ${err instanceof Error ? err.message : err}`);
      webhook?.send({ type: 'execution_failed', jobId: job.id, timestamp: new Date().toISOString(), data: { error: err instanceof Error ? err.message : String(err) } });
      throw err;
    }
  });

  // Auth middleware
  const authMiddleware: express.RequestHandler = (req, res, next) => {
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token || !WebhookReporter.verifyToken(token, config.secret)) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    next();
  };

  // Routes
  app.post('/execute', authMiddleware, (req, res) => {
    const { phase, prompt, systemPrompt, repoUrl, branch } = req.body;
    if (!phase || !prompt) {
      res.status(400).json({ error: 'phase and prompt are required' });
      return;
    }
    const result = queue.enqueue(phase, prompt, { systemPrompt, repoUrl: repoUrl || config.repoUrl, branch });
    res.json(result);
  });

  app.get('/status/:jobId', authMiddleware, (req, res) => {
    const job = queue.getJob(req.params.jobId as string);
    if (!job) { res.status(404).json({ error: 'Job not found' }); return; }
    const { abortController, ...safeJob } = job;
    res.json(safeJob);
  });

  app.delete('/cancel/:jobId', authMiddleware, (req, res) => {
    const cancelled = queue.cancel(req.params.jobId as string);
    res.json({ cancelled });
  });

  registerHealthRoutes(app, () => queue.getStatus(), { maxConcurrent, phases });

  // Graceful shutdown
  const shutdown = () => {
    console.log('Shutting down worker...');
    queue.cancelAll();
    logger.cleanup();
    process.exit(0);
  };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);

  return { app, queue, logger, start: () => app.listen(config.port, () => console.log(`Worker listening on port ${config.port}`)) };
}
