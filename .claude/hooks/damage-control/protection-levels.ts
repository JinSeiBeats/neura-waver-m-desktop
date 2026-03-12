/**
 * File Protection Service
 *
 * Implements 3-tier file protection system for the master-weaver-master meta-repo:
 * - Zero Access: No operations allowed (secrets, system files)
 * - Read-Only: Only read operations allowed (git internals, build output)
 * - No-Delete: Read and write allowed, delete blocked (configs, packages)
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

  checkAccess(
    filePath: string,
    operation: FileOperation | string,
  ): PathAccessCheckResult {
    const normalizedPath = this.normalizePath(filePath);

    const zeroAccess = this.matchesPatterns(normalizedPath, this.config.zeroAccess);
    const readOnly = this.matchesPatterns(normalizedPath, this.config.readOnly);
    const noDelete = this.matchesPatterns(normalizedPath, this.config.noDelete);

    if (zeroAccess) {
      return {
        denied: true,
        level: ProtectionLevel.ZERO_ACCESS,
        path: filePath,
        reason: "This path has zero access protection - all operations blocked",
        suggestion: "This file/directory is protected for security reasons",
      };
    }

    if (readOnly) {
      if (operation === FileOperation.WRITE || operation === FileOperation.DELETE) {
        return {
          denied: true,
          level: ProtectionLevel.READ_ONLY,
          path: filePath,
          reason: "This path is read-only - write and delete operations blocked",
          suggestion: "Read operations are allowed",
        };
      }
      return { denied: false, level: ProtectionLevel.READ_ONLY, path: filePath };
    }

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
      return { denied: false, level: ProtectionLevel.NO_DELETE, path: filePath };
    }

    return { denied: false, level: ProtectionLevel.FULL_ACCESS, path: filePath };
  }

  getProtectionLevel(filePath: string): ProtectionLevel {
    const normalizedPath = this.normalizePath(filePath);
    if (this.matchesPatterns(normalizedPath, this.config.zeroAccess)) return ProtectionLevel.ZERO_ACCESS;
    if (this.matchesPatterns(normalizedPath, this.config.readOnly)) return ProtectionLevel.READ_ONLY;
    if (this.matchesPatterns(normalizedPath, this.config.noDelete)) return ProtectionLevel.NO_DELETE;
    return ProtectionLevel.FULL_ACCESS;
  }

  addProtection(level: ProtectionLevel, pathPattern: string): void {
    const normalizedPath = this.normalizePath(pathPattern);
    switch (level) {
      case ProtectionLevel.ZERO_ACCESS:
        if (!this.config.zeroAccess.includes(normalizedPath)) this.config.zeroAccess.push(normalizedPath);
        break;
      case ProtectionLevel.READ_ONLY:
        if (!this.config.readOnly.includes(normalizedPath)) this.config.readOnly.push(normalizedPath);
        break;
      case ProtectionLevel.NO_DELETE:
        if (!this.config.noDelete.includes(normalizedPath)) this.config.noDelete.push(normalizedPath);
        break;
    }
  }

  removeProtection(pathPattern: string): boolean {
    const normalizedPath = this.normalizePath(pathPattern);
    let removed = false;
    const removeFrom = (arr: string[]) => {
      const index = arr.indexOf(normalizedPath);
      if (index !== -1) { arr.splice(index, 1); removed = true; }
    };
    removeFrom(this.config.zeroAccess);
    removeFrom(this.config.readOnly);
    removeFrom(this.config.noDelete);
    return removed;
  }

  getConfig(): Readonly<PathProtectionConfig> {
    return {
      zeroAccess: [...this.config.zeroAccess],
      readOnly: [...this.config.readOnly],
      noDelete: [...this.config.noDelete],
    };
  }

  private matchesPatterns(filePath: string, patterns: string[]): boolean {
    for (const pattern of patterns) {
      if (this.matchPattern(filePath, pattern)) return true;
    }
    return false;
  }

  private matchPattern(filePath: string, pattern: string): boolean {
    const normalizedPattern = this.normalizePath(pattern);
    if (filePath === normalizedPattern) return true;
    return this.globToRegex(normalizedPattern).test(filePath);
  }

  private globToRegex(pattern: string): RegExp {
    let regexStr = pattern
      .replace(/[.+^${}()|[\]\\]/g, "\\$&")
      .replace(/\*\*/g, "<!DOUBLESTAR!>")
      .replace(/\*/g, "[^/\\\\]*")
      .replace(/<!DOUBLESTAR!>/g, ".*")
      .replace(/\?/g, "[^/\\\\]");
    return new RegExp(`^${regexStr}$`, "i");
  }

  private normalizePath(filePath: string): string {
    if (filePath.startsWith("~")) {
      filePath = path.join(os.homedir(), filePath.slice(1));
    }
    return path.normalize(filePath).replace(/\\/g, "/");
  }
}

// ============================================================================
// Master-Weaver-Master Protection Configuration
// ============================================================================

export const MW_MASTER_PROTECTION: PathProtectionConfig = {
  zeroAccess: [
    // System directories
    "/etc/**", "/sys/**", "/proc/**", "/dev/**",
    "C:/Windows/System32/**", "C:/Windows/SysWOW64/**",
    // SSH keys
    "~/.ssh/id_*", "~/.ssh/*_rsa", "~/.ssh/*_ed25519",
    // Secrets and credentials
    "**/.env", "**/.env.local", "**/.env.production",
    "**/secrets.json", "**/credentials.json", "**/secret.key",
    "**/.aws/credentials", "**/.gcp/credentials.json",
  ],
  readOnly: [
    // Git internals
    ".git/objects/**", ".git/refs/**", ".git/HEAD",
    // Dependencies
    "node_modules/**", ".pnpm-store/**",
    // Lock files
    "pnpm-lock.yaml", "yarn.lock",
  ],
  noDelete: [
    // Meta-repo root configs
    "package.json", "pnpm-workspace.yaml", "turbo.json",
    // Ecosystem registry (critical)
    "ecosystem.json",
    // Shared packages
    "packages/*/package.json", "packages/*/tsconfig.json",
    // Templates (canonical configs)
    "templates/**",
    // Audit system
    "audit/**",
    // CLI
    "cli/**",
    // Claude Code configuration
    ".claude/**",
    // Git config
    ".git/**", ".gitignore", ".gitattributes",
    // Documentation
    "CLAUDE.md", "README.md", "LICENSE",
  ],
};

// Re-export with the name hooks expect
export const FINDER_PROTECTION = MW_MASTER_PROTECTION;

export function createProtectionService(): FileProtectionService {
  return new FileProtectionService(MW_MASTER_PROTECTION);
}
