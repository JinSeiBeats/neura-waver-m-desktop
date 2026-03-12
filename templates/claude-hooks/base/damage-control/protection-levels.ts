/**
 * File Protection Service
 *
 * Implements 3-tier file protection system adapted from master-weaver
 * for the Finder monorepo:
 * - Zero Access: No operations allowed (secrets, system files)
 * - Read-Only: Only read operations allowed (git internals, build output)
 * - No-Delete: Read and write allowed, delete blocked (configs, databases)
 */

import * as path from "path";
import * as os from "os";
import {
  ProtectionLevel,
  PathProtectionConfig,
  PathAccessCheckResult,
  FileOperation,
} from "./types";

export class FileProtectionService {
  private config: PathProtectionConfig;

  constructor(config: PathProtectionConfig) {
    this.config = config;
  }

  /**
   * Check if a file operation is allowed.
   */
  checkAccess(
    filePath: string,
    operation: FileOperation | string,
  ): PathAccessCheckResult {
    const normalizedPath = this.normalizePath(filePath);

    const zeroAccess = this.matchesPatterns(
      normalizedPath,
      this.config.zeroAccess,
    );
    const readOnly = this.matchesPatterns(
      normalizedPath,
      this.config.readOnly,
    );
    const noDelete = this.matchesPatterns(
      normalizedPath,
      this.config.noDelete,
    );

    // Zero access - block all operations
    if (zeroAccess) {
      return {
        denied: true,
        level: ProtectionLevel.ZERO_ACCESS,
        path: filePath,
        reason:
          "This path has zero access protection - all operations blocked",
        suggestion: "This file/directory is protected for security reasons",
      };
    }

    // Read-only - block write/delete operations
    if (readOnly) {
      if (
        operation === FileOperation.WRITE ||
        operation === FileOperation.DELETE
      ) {
        return {
          denied: true,
          level: ProtectionLevel.READ_ONLY,
          path: filePath,
          reason:
            "This path is read-only - write and delete operations blocked",
          suggestion: "Read operations are allowed",
        };
      }
      return {
        denied: false,
        level: ProtectionLevel.READ_ONLY,
        path: filePath,
      };
    }

    // No-delete - block delete operations
    if (noDelete) {
      if (operation === FileOperation.DELETE) {
        return {
          denied: true,
          level: ProtectionLevel.NO_DELETE,
          path: filePath,
          reason: "This path is protected from deletion",
          suggestion: "Read and write operations are allowed",
        };
      }
      return {
        denied: false,
        level: ProtectionLevel.NO_DELETE,
        path: filePath,
      };
    }

    // No protection
    return {
      denied: false,
      level: ProtectionLevel.FULL_ACCESS,
      path: filePath,
    };
  }

  /**
   * Get what protection level applies to a path.
   */
  getProtectionLevel(filePath: string): ProtectionLevel {
    const normalizedPath = this.normalizePath(filePath);

    if (this.matchesPatterns(normalizedPath, this.config.zeroAccess)) {
      return ProtectionLevel.ZERO_ACCESS;
    }
    if (this.matchesPatterns(normalizedPath, this.config.readOnly)) {
      return ProtectionLevel.READ_ONLY;
    }
    if (this.matchesPatterns(normalizedPath, this.config.noDelete)) {
      return ProtectionLevel.NO_DELETE;
    }
    return ProtectionLevel.FULL_ACCESS;
  }

  /**
   * Add path to protection level.
   */
  addProtection(level: ProtectionLevel, pathPattern: string): void {
    const normalizedPath = this.normalizePath(pathPattern);

    switch (level) {
      case ProtectionLevel.ZERO_ACCESS:
        if (!this.config.zeroAccess.includes(normalizedPath)) {
          this.config.zeroAccess.push(normalizedPath);
        }
        break;
      case ProtectionLevel.READ_ONLY:
        if (!this.config.readOnly.includes(normalizedPath)) {
          this.config.readOnly.push(normalizedPath);
        }
        break;
      case ProtectionLevel.NO_DELETE:
        if (!this.config.noDelete.includes(normalizedPath)) {
          this.config.noDelete.push(normalizedPath);
        }
        break;
    }
  }

  /**
   * Remove path from protection.
   */
  removeProtection(pathPattern: string): boolean {
    const normalizedPath = this.normalizePath(pathPattern);
    let removed = false;

    const removeFrom = (arr: string[]) => {
      const index = arr.indexOf(normalizedPath);
      if (index !== -1) {
        arr.splice(index, 1);
        removed = true;
      }
    };

    removeFrom(this.config.zeroAccess);
    removeFrom(this.config.readOnly);
    removeFrom(this.config.noDelete);

    return removed;
  }

  /**
   * Get current protection config.
   */
  getConfig(): Readonly<PathProtectionConfig> {
    return {
      zeroAccess: [...this.config.zeroAccess],
      readOnly: [...this.config.readOnly],
      noDelete: [...this.config.noDelete],
    };
  }

  // ===========================================================================
  // Private methods
  // ===========================================================================

  private matchesPatterns(
    filePath: string,
    patterns: string[],
  ): boolean {
    for (const pattern of patterns) {
      if (this.matchPattern(filePath, pattern)) {
        return true;
      }
    }
    return false;
  }

  private matchPattern(filePath: string, pattern: string): boolean {
    const normalizedPattern = this.normalizePath(pattern);

    // Exact match
    if (filePath === normalizedPattern) {
      return true;
    }

    // Convert glob pattern to regex
    const regexPattern = this.globToRegex(normalizedPattern);
    return regexPattern.test(filePath);
  }

  private globToRegex(pattern: string): RegExp {
    // Escape special regex characters except * and ?
    let regexStr = pattern
      .replace(/[.+^${}()|[\]\\]/g, "\\$&")
      .replace(/\*\*/g, "<!DOUBLESTAR!>")
      .replace(/\*/g, "[^/\\\\]*")
      .replace(/<!DOUBLESTAR!>/g, ".*")
      .replace(/\?/g, "[^/\\\\]");

    // Anchor and make case-insensitive (Windows compatibility)
    return new RegExp(`^${regexStr}$`, "i");
  }

  private normalizePath(filePath: string): string {
    // Expand tilde
    if (filePath.startsWith("~")) {
      filePath = path.join(os.homedir(), filePath.slice(1));
    }

    // Normalize slashes and resolve
    return path.normalize(filePath).replace(/\\/g, "/");
  }
}

// ============================================================================
// Finder-Specific Protection Configuration
// ============================================================================

export const FINDER_PROTECTION: PathProtectionConfig = {
  zeroAccess: [
    // System directories (Unix)
    "/etc/**",
    "/sys/**",
    "/proc/**",
    "/dev/**",
    // System directories (Windows)
    "C:/Windows/System32/**",
    "C:/Windows/SysWOW64/**",
    // SSH keys
    "~/.ssh/id_*",
    "~/.ssh/*_rsa",
    "~/.ssh/*_ed25519",
    // Secrets and credentials
    "**/.env",
    "**/.env.local",
    "**/.env.production",
    "**/secrets.json",
    "**/credentials.json",
    "**/secret.key",
    "**/.aws/credentials",
    "**/.gcp/credentials.json",
    // Database WAL/SHM (concurrent access can corrupt)
    "**/*.db-wal",
    "**/*.db-shm",
  ],
  readOnly: [
    // Git internals
    ".git/objects/**",
    ".git/refs/**",
    ".git/HEAD",
    // Dependencies
    "node_modules/**",
    ".pnpm-store/**",
    // Lock files
    "pnpm-lock.yaml",
    "yarn.lock",
    // Build artifacts
    "apps/*/.next/**",
    "packages/*/dist/**",
  ],
  noDelete: [
    // Monorepo root configs
    "package.json",
    "pnpm-workspace.yaml",
    "turbo.json",
    "tsconfig.base.json",
    ".nvmrc",
    // Per-app configs
    "apps/*/package.json",
    "apps/*/tsconfig.json",
    "apps/*/next.config.*",
    // Shared package configs
    "packages/*/package.json",
    "packages/*/tsconfig.json",
    // Claude Code configuration
    ".claude/**",
    // Serena configuration
    ".serena/project.yml",
    ".serena/project.local.yml",
    // Git config
    ".git/**",
    ".gitignore",
    ".gitattributes",
    // CI/CD
    ".github/**",
    // Documentation
    "CLAUDE.md",
    "README.md",
    "LICENSE",
    // Database files (read/write OK, delete blocked)
    "**/finderfinder.db",
    "**/filamenthub.db",
    "**/machinefinder.db",
    "**/resinhub.db",
  ],
};

/**
 * Create a FileProtectionService with finder-specific defaults.
 */
export function createFinderProtectionService(): FileProtectionService {
  return new FileProtectionService(FINDER_PROTECTION);
}
