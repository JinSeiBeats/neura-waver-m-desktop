import { randomUUID } from 'node:crypto';
import type { Job, JobPhase, QueueStatus } from './types.js';

export class JobQueue {
  private jobs = new Map<string, Job>();
  private queue: string[] = [];
  private maxConcurrent: number;
  private executeFn: (job: Job, signal: AbortSignal) => Promise<void>;
  private completedTotal = 0;
  private failedTotal = 0;
  private cancelledTotal = 0;

  constructor(
    maxConcurrent: number,
    executeFn: (job: Job, signal: AbortSignal) => Promise<void>,
  ) {
    this.maxConcurrent = maxConcurrent;
    this.executeFn = executeFn;
  }

  enqueue(phase: JobPhase, prompt: string, options?: Partial<Job>): { jobId: string; queued: boolean } {
    const jobId = randomUUID();
    const job: Job = {
      id: jobId,
      phase,
      status: 'queued',
      prompt,
      createdAt: new Date(),
      abortController: new AbortController(),
      ...options,
    };
    this.jobs.set(jobId, job);
    this.queue.push(jobId);
    this.processNext();
    return { jobId, queued: true };
  }

  cancel(jobId: string): boolean {
    const job = this.jobs.get(jobId);
    if (!job) return false;
    if (job.status === 'running') {
      job.abortController?.abort();
      job.status = 'cancelled';
      this.cancelledTotal++;
    } else if (job.status === 'queued') {
      job.status = 'cancelled';
      this.queue = this.queue.filter(id => id !== jobId);
      this.cancelledTotal++;
    }
    return true;
  }

  cancelAll(): void {
    for (const [, job] of this.jobs) {
      if (job.status === 'running' || job.status === 'queued') {
        this.cancel(job.id);
      }
    }
  }

  getJob(jobId: string): Job | undefined {
    return this.jobs.get(jobId);
  }

  getStatus(): QueueStatus {
    let activeJobs = 0;
    let queuedJobs = 0;
    for (const [, job] of this.jobs) {
      if (job.status === 'running') activeJobs++;
      if (job.status === 'queued') queuedJobs++;
    }
    return { activeJobs, queuedJobs, completedTotal: this.completedTotal, failedTotal: this.failedTotal, cancelledTotal: this.cancelledTotal };
  }

  private get activeCount(): number {
    let count = 0;
    for (const [, job] of this.jobs) {
      if (job.status === 'running') count++;
    }
    return count;
  }

  private async processNext(): Promise<void> {
    if (this.activeCount >= this.maxConcurrent || this.queue.length === 0) return;

    const jobId = this.queue.shift();
    if (!jobId) return;

    const job = this.jobs.get(jobId);
    if (!job || job.status !== 'queued') { this.processNext(); return; }

    job.status = 'running';
    job.startedAt = new Date();

    try {
      await this.executeFn(job, job.abortController!.signal);
      if (job.status === 'running') {
        job.status = 'completed';
        job.completedAt = new Date();
        this.completedTotal++;
      }
    } catch (err) {
      if ((job.status as string) !== 'cancelled') {
        job.status = 'failed';
        job.completedAt = new Date();
        job.error = { message: err instanceof Error ? err.message : String(err), category: 'unknown' };
        this.failedTotal++;
      }
    } finally {
      this.processNext();
    }
  }
}
