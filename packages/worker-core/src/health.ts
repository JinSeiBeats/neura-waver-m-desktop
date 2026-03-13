import type { Express } from 'express';
import type { HealthStatus, QueueStatus } from './types.js';

const startTime = Date.now();

export function registerHealthRoutes(app: Express, getQueueStatus: () => QueueStatus, config: { maxConcurrent: number; phases: string[] }): void {
  app.get('/health', (_req, res) => {
    const status = getHealthStatus(getQueueStatus(), config);
    res.json(status);
  });

  app.get('/metrics', (_req, res) => {
    const status = getHealthStatus(getQueueStatus(), config);
    res.json({
      uptime: status.uptime,
      ...status.queue,
      memory: status.memory,
    });
  });

  app.get('/status', (_req, res) => {
    const status = getHealthStatus(getQueueStatus(), config);
    res.json({
      ...status,
      version: process.env.npm_package_version || '1.0.0',
      node: process.version,
    });
  });
}

function getHealthStatus(queue: QueueStatus, config: { maxConcurrent: number; phases: string[] }): HealthStatus {
  const mem = process.memoryUsage();
  return {
    status: queue.activeJobs >= config.maxConcurrent ? 'degraded' : 'healthy',
    uptime: Math.floor((Date.now() - startTime) / 1000),
    queue,
    memory: { heapUsed: mem.heapUsed, heapTotal: mem.heapTotal, rss: mem.rss },
    config: { maxConcurrent: config.maxConcurrent, phases: config.phases },
  };
}
