import { appendFileSync, existsSync, mkdirSync, readdirSync, statSync, unlinkSync } from 'node:fs';
import { join } from 'node:path';

export class WorkerLogger {
  private logDir: string;
  private retentionDays: number;

  constructor(logDir?: string, retentionDays = 7) {
    this.logDir = logDir || join(process.cwd(), 'logs');
    this.retentionDays = retentionDays;
    mkdirSync(this.logDir, { recursive: true });
  }

  log(jobId: string, level: 'info' | 'warn' | 'error', component: string, message: string, extra?: Record<string, unknown>): void {
    const entry = {
      timestamp: new Date().toISOString(),
      level,
      component,
      message,
      jobId,
      ...extra,
    };
    const filePath = join(this.logDir, `${jobId}.jsonl`);
    appendFileSync(filePath, JSON.stringify(entry) + '\n');
  }

  cleanup(): void {
    const cutoff = Date.now() - this.retentionDays * 86_400_000;
    try {
      for (const file of readdirSync(this.logDir)) {
        const filePath = join(this.logDir, file);
        const stat = statSync(filePath);
        if (stat.mtimeMs < cutoff) {
          unlinkSync(filePath);
        }
      }
    } catch {
      // Ignore cleanup errors
    }
  }
}
