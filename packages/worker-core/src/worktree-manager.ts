import { execSync } from 'node:child_process';
import { existsSync, rmSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';

export class WorktreeManager {
  private baseDir: string;
  private repoUrl?: string;
  private repoDir: string;

  constructor(options: { baseDir?: string; repoUrl?: string }) {
    this.baseDir = options.baseDir || join(process.cwd(), '.worktrees');
    this.repoUrl = options.repoUrl;
    this.repoDir = join(this.baseDir, '_repo');
    mkdirSync(this.baseDir, { recursive: true });
  }

  async createWorktree(branch?: string): Promise<{ path: string; branch: string }> {
    const worktreeId = randomUUID().slice(0, 8);
    const branchName = branch || `worktree-${worktreeId}`;
    const worktreePath = join(this.baseDir, worktreeId);

    // Ensure base repo exists
    if (!existsSync(this.repoDir)) {
      if (this.repoUrl) {
        execSync(`git clone --bare ${this.repoUrl} ${this.repoDir}`, { stdio: 'pipe' });
      } else {
        throw new Error('No repo URL configured and no local repo found');
      }
    }

    // Fetch latest
    execSync('git fetch origin', { cwd: this.repoDir, stdio: 'pipe' });

    // Create worktree
    execSync(`git worktree add ${worktreePath} -b ${branchName} origin/dev`, {
      cwd: this.repoDir,
      stdio: 'pipe',
    });

    return { path: worktreePath, branch: branchName };
  }

  async removeWorktree(path: string): Promise<void> {
    if (existsSync(path)) {
      try {
        execSync(`git worktree remove ${path} --force`, { cwd: this.repoDir, stdio: 'pipe' });
      } catch {
        rmSync(path, { recursive: true, force: true });
      }
    }
  }

  cleanupStale(): void {
    try {
      execSync('git worktree prune', { cwd: this.repoDir, stdio: 'pipe' });
    } catch {
      // Ignore errors during cleanup
    }
  }
}
