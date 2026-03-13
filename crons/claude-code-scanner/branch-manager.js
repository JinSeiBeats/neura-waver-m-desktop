import { execSync } from 'node:child_process';
import { join } from 'node:path';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const GIT_OPTS = (cwd) => ({
  cwd,
  encoding: 'utf-8',
  stdio: ['pipe', 'pipe', 'pipe'],
});

const BRANCH = 'claude-code-latest';

/**
 * Ensure the claude-code-latest branch exists, creating it from master if needed.
 * @param {string} root - Repository root path
 * @returns {{ created: boolean, branch: string }}
 */
export function ensureTestBranch(root) {
  const existing = execSync(
    `git branch --list ${BRANCH}`,
    GIT_OPTS(root),
  ).trim();

  if (existing) {
    return { created: false, branch: BRANCH };
  }

  execSync(`git branch ${BRANCH} master`, GIT_OPTS(root));
  return { created: true, branch: BRANCH };
}

/**
 * Update the claude-code-latest branch with a new Claude Code version.
 * Uses a temporary worktree to avoid disturbing the current working tree.
 * @param {string} root - Repository root path
 * @param {string} newVersion - Semver version string to set
 * @returns {{ updated: boolean, version: string }}
 */
export function updateTestBranch(root, newVersion) {
  const tmpPath = join(root, '.worktrees', `claude-code-latest-${Date.now()}`);

  try {
    execSync(
      `git worktree add --detach "${tmpPath}" ${BRANCH}`,
      GIT_OPTS(root),
    );

    execSync(`git checkout ${BRANCH}`, GIT_OPTS(tmpPath));

    const pkgPath = join(tmpPath, 'package.json');
    let changed = false;

    if (existsSync(pkgPath)) {
      const pkg = JSON.parse(readFileSync(pkgPath, 'utf-8'));
      const depKeys = ['dependencies', 'devDependencies', 'optionalDependencies'];
      const targetNames = ['@anthropic-ai/claude-code', 'claude'];

      for (const section of depKeys) {
        if (!pkg[section]) continue;
        for (const name of targetNames) {
          if (pkg[section][name]) {
            pkg[section][name] = newVersion;
            changed = true;
          }
        }
      }

      if (changed) {
        writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n', 'utf-8');
      }
    }

    if (!changed) {
      const versionFilePath = join(tmpPath, '.claude-code-version');
      writeFileSync(versionFilePath, newVersion, 'utf-8');
    }

    execSync('git add -A', GIT_OPTS(tmpPath));
    execSync(
      `git commit -m "chore: bump claude-code to v${newVersion} for testing"`,
      GIT_OPTS(tmpPath),
    );

    return { updated: true, version: newVersion };
  } finally {
    try {
      execSync(
        `git worktree remove "${tmpPath}" --force`,
        GIT_OPTS(root),
      );
    } catch {
      // Best-effort cleanup; worktree may already be gone
    }
  }
}

/**
 * Get the current status of the claude-code-latest branch.
 * @param {string} root - Repository root path
 * @returns {{ exists: boolean, head: string|null, lastCommitDate: string|null }}
 */
export function getTestBranchStatus(root) {
  const existing = execSync(
    `git branch --list ${BRANCH}`,
    GIT_OPTS(root),
  ).trim();

  if (!existing) {
    return { exists: false, head: null, lastCommitDate: null };
  }

  const head = execSync(
    `git log ${BRANCH} -1 --format=%H`,
    GIT_OPTS(root),
  ).trim();

  const lastCommitDate = execSync(
    `git log ${BRANCH} -1 --format=%ci`,
    GIT_OPTS(root),
  ).trim();

  return { exists: true, head, lastCommitDate };
}
