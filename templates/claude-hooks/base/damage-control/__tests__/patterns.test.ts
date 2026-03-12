/**
 * Damage Control Tests
 *
 * Tests for pattern matching, file protection, and the overall damage control system.
 * Run from any app: npx vitest run ../../.claude/hooks/damage-control/__tests__/patterns.test.ts
 * Or: npx vitest run --config .claude/hooks/damage-control/vitest.config.ts
 */

import { describe, it, expect } from "vitest";
import {
  DamagePatternMatcher,
  matchPattern,
  defaultMatcher,
  FileProtectionService,
  FINDER_PROTECTION,
  createFinderProtectionService,
  ALL_PATTERNS,
  FILE_SYSTEM_PATTERNS,
  GIT_PATTERNS,
  DATABASE_PATTERNS,
  SYSTEM_PATTERNS,
  CONTAINER_PATTERNS,
  PACKAGE_MANAGER_PATTERNS,
  ENV_PATTERNS,
  FINDER_PATTERNS,
  DamageAction,
  DamageSeverity,
  ProtectionLevel,
  FileOperation,
} from "../index";

// ============================================================================
// Enum Tests
// ============================================================================

describe("Enums", () => {
  it("DamageSeverity has all levels", () => {
    expect(DamageSeverity.LOW).toBe("low");
    expect(DamageSeverity.MEDIUM).toBe("medium");
    expect(DamageSeverity.HIGH).toBe("high");
    expect(DamageSeverity.CRITICAL).toBe("critical");
  });

  it("DamageAction has all actions", () => {
    expect(DamageAction.BLOCK).toBe("block");
    expect(DamageAction.ASK).toBe("ask");
    expect(DamageAction.WARN).toBe("warn");
    expect(DamageAction.ALLOW).toBe("allow");
  });

  it("ProtectionLevel has all levels", () => {
    expect(ProtectionLevel.ZERO_ACCESS).toBe("zero-access");
    expect(ProtectionLevel.READ_ONLY).toBe("read-only");
    expect(ProtectionLevel.NO_DELETE).toBe("no-delete");
    expect(ProtectionLevel.FULL_ACCESS).toBe("full-access");
  });
});

// ============================================================================
// Pattern Collection Tests
// ============================================================================

describe("Pattern Collections", () => {
  it("ALL_PATTERNS combines all category arrays", () => {
    const totalExpected =
      FILE_SYSTEM_PATTERNS.length +
      GIT_PATTERNS.length +
      DATABASE_PATTERNS.length +
      SYSTEM_PATTERNS.length +
      CONTAINER_PATTERNS.length +
      PACKAGE_MANAGER_PATTERNS.length +
      ENV_PATTERNS.length +
      FINDER_PATTERNS.length;
    expect(ALL_PATTERNS.length).toBe(totalExpected);
  });

  it("all patterns have required fields", () => {
    for (const p of ALL_PATTERNS) {
      expect(p.name).toBeTruthy();
      expect(p.pattern).toBeInstanceOf(RegExp);
      expect(Object.values(DamageAction)).toContain(p.action);
      expect(Object.values(DamageSeverity)).toContain(p.severity);
      expect(p.reason).toBeTruthy();
      expect(p.impact).toBeTruthy();
    }
  });

  it("pattern names are unique", () => {
    const names = ALL_PATTERNS.map((p) => p.name);
    const unique = new Set(names);
    expect(unique.size).toBe(names.length);
  });
});

// ============================================================================
// File System Pattern Tests
// ============================================================================

describe("File System Patterns", () => {
  const matcher = new DamagePatternMatcher(FILE_SYSTEM_PATTERNS);

  it("blocks rm -rf /", () => {
    const result = matcher.matchString("rm -rf /");
    expect(result.isDangerous).toBe(true);
    expect(result.action).toBe(DamageAction.BLOCK);
    expect(result.severity).toBe(DamageSeverity.CRITICAL);
  });

  it("blocks rm -rf --no-preserve-root", () => {
    const result = matcher.matchString("rm -rf / --no-preserve-root");
    expect(result.isDangerous).toBe(true);
    expect(result.action).toBe(DamageAction.BLOCK);
  });

  it("blocks .git directory deletion", () => {
    const result = matcher.matchString("rm -rf .git");
    expect(result.isDangerous).toBe(true);
    expect(result.action).toBe(DamageAction.BLOCK);
  });

  it("warns on chmod 777", () => {
    const result = matcher.matchString("chmod 777 /etc/passwd");
    expect(result.isDangerous).toBe(true);
    expect(result.action).toBe(DamageAction.WARN);
  });

  it("blocks chown on system directories", () => {
    const result = matcher.matchString("chown -R user:user /etc");
    expect(result.isDangerous).toBe(true);
  });

  it("warns on generic rm -rf (not root)", () => {
    const result = matcher.matchString("rm -rf some-directory");
    expect(result.isDangerous).toBe(true);
    expect(result.action).toBe(DamageAction.WARN);
  });

  it("allows safe rm -rf targets (.next, dist, node_modules)", () => {
    // These should match the generic rm -rf pattern but only warn
    const resultNext = matcher.matchString("rm -rf .next");
    expect(resultNext.action).not.toBe(DamageAction.BLOCK);

    const resultDist = matcher.matchString("rm -rf dist");
    expect(resultDist.action).not.toBe(DamageAction.BLOCK);
  });
});

// ============================================================================
// Git Pattern Tests
// ============================================================================

describe("Git Patterns", () => {
  const matcher = new DamagePatternMatcher(GIT_PATTERNS);

  it("blocks force push to main/master with --force flag", () => {
    expect(matcher.matchString("git push --force origin main").isDangerous).toBe(true);
    expect(matcher.matchString("git push --force origin main").action).toBe(DamageAction.BLOCK);
  });

  it("catches force push to any branch with --force", () => {
    const result = matcher.matchString("git push --force origin dev");
    expect(result.isDangerous).toBe(true);
    expect(result.action).toBe(DamageAction.ASK);
  });

  it("asks on git reset --hard", () => {
    const result = matcher.matchString("git reset --hard HEAD~5");
    expect(result.isDangerous).toBe(true);
    expect(result.action).toBe(DamageAction.ASK);
  });

  it("asks on git clean -fdx", () => {
    const result = matcher.matchString("git clean -fdx");
    expect(result.isDangerous).toBe(true);
    expect(result.action).toBe(DamageAction.ASK);
  });

  it("allows safe git operations", () => {
    expect(matcher.matchString("git status").isDangerous).toBe(false);
    expect(matcher.matchString("git log --oneline").isDangerous).toBe(false);
    expect(matcher.matchString("git diff HEAD").isDangerous).toBe(false);
    expect(matcher.matchString("git push origin dev").isDangerous).toBe(false);
  });
});

// ============================================================================
// Database Pattern Tests
// ============================================================================

describe("Database Patterns", () => {
  const matcher = new DamagePatternMatcher(DATABASE_PATTERNS);

  it("blocks DELETE without WHERE", () => {
    const result = matcher.matchString("DELETE FROM users;");
    expect(result.isDangerous).toBe(true);
    expect(result.action).toBe(DamageAction.BLOCK);
  });

  it("allows DELETE with WHERE", () => {
    const result = matcher.matchString("DELETE FROM users WHERE id = 5;");
    expect(result.isDangerous).toBe(false);
  });

  it("blocks UPDATE without WHERE", () => {
    const result = matcher.matchString("UPDATE users SET role = 'admin';");
    expect(result.isDangerous).toBe(true);
  });

  it("allows UPDATE with WHERE", () => {
    const result = matcher.matchString("UPDATE users SET role = 'admin' WHERE id = 1;");
    expect(result.isDangerous).toBe(false);
  });

  it("blocks DROP TABLE", () => {
    const result = matcher.matchString("DROP TABLE users;");
    expect(result.isDangerous).toBe(true);
    expect(result.action).toBe(DamageAction.BLOCK);
    expect(result.severity).toBe(DamageSeverity.HIGH);
  });

  it("blocks DROP DATABASE", () => {
    const result = matcher.matchString("DROP DATABASE finder_db;");
    expect(result.isDangerous).toBe(true);
  });

  it("blocks TRUNCATE", () => {
    const result = matcher.matchString("TRUNCATE TABLE sessions;");
    expect(result.isDangerous).toBe(true);
  });
});

// ============================================================================
// System Pattern Tests
// ============================================================================

describe("System Patterns", () => {
  const matcher = new DamagePatternMatcher(SYSTEM_PATTERNS);

  it("blocks mkfs", () => {
    const result = matcher.matchString("mkfs.ext4 /dev/sda1");
    expect(result.isDangerous).toBe(true);
    expect(result.severity).toBe(DamageSeverity.CRITICAL);
  });

  it("blocks killall/pkill system processes", () => {
    expect(matcher.matchString("killall node").isDangerous).toBe(true);
    expect(matcher.matchString("pkill -9 nginx").isDangerous).toBe(true);
  });

  it("blocks shutdown/reboot", () => {
    expect(matcher.matchString("shutdown -h now").isDangerous).toBe(true);
    expect(matcher.matchString("reboot").isDangerous).toBe(true);
  });
});

// ============================================================================
// Container Pattern Tests
// ============================================================================

describe("Container Patterns", () => {
  const matcher = new DamagePatternMatcher(CONTAINER_PATTERNS);

  it("blocks docker system prune", () => {
    const result = matcher.matchString("docker system prune -a");
    expect(result.isDangerous).toBe(true);
  });

  it("blocks docker volume prune", () => {
    const result = matcher.matchString("docker volume prune -f");
    expect(result.isDangerous).toBe(true);
  });

  it("blocks docker rm -f on all containers", () => {
    const result = matcher.matchString("docker rm -f $(docker ps -aq)");
    expect(result.isDangerous).toBe(true);
  });

  it("allows safe docker operations", () => {
    expect(matcher.matchString("docker ps").isDangerous).toBe(false);
    expect(matcher.matchString("docker build .").isDangerous).toBe(false);
    expect(matcher.matchString("docker logs app").isDangerous).toBe(false);
  });
});

// ============================================================================
// Environment Pattern Tests
// ============================================================================

describe("Environment Patterns", () => {
  const matcher = new DamagePatternMatcher(ENV_PATTERNS);

  it("blocks removing .env files", () => {
    expect(matcher.matchString("rm .env").isDangerous).toBe(true);
    expect(matcher.matchString("rm .env.local").isDangerous).toBe(true);
    expect(matcher.matchString("rm .env.production").isDangerous).toBe(true);
  });

  it("warns on echoing secrets", () => {
    const result = matcher.matchString("echo $SECRET_KEY");
    expect(result.isDangerous).toBe(true);
  });

  it("warns on echoing secret tokens", () => {
    const result = matcher.matchString("echo $API_TOKEN");
    expect(result.isDangerous).toBe(true);
    expect(result.action).toBe(DamageAction.WARN);
  });
});

// ============================================================================
// Finder-Specific Pattern Tests
// ============================================================================

describe("Finder Patterns", () => {
  const matcher = new DamagePatternMatcher(FINDER_PATTERNS);

  it("blocks Railway production deploy", () => {
    const result = matcher.matchString("railway up --environment production");
    expect(result.isDangerous).toBe(true);
    expect(result.action).toBe(DamageAction.BLOCK);
  });

  it("blocks finder database deletion", () => {
    expect(matcher.matchString("rm finderfinder.db").isDangerous).toBe(true);
    expect(matcher.matchString("rm filamenthub.db").isDangerous).toBe(true);
    expect(matcher.matchString("rm machinefinder.db").isDangerous).toBe(true);
    expect(matcher.matchString("rm resinhub.db").isDangerous).toBe(true);
  });

  it("blocks packages/shared directory deletion", () => {
    const result = matcher.matchString("rm -rf packages/shared");
    expect(result.isDangerous).toBe(true);
    expect(result.action).toBe(DamageAction.BLOCK);
  });

  it("blocks drizzle-kit push to production", () => {
    const result = matcher.matchString("npx drizzle-kit push --config drizzle.config.ts production");
    expect(result.isDangerous).toBe(true);
    expect(result.action).toBe(DamageAction.BLOCK);
  });

  it("blocks git add .env", () => {
    expect(matcher.matchString("git add .env").isDangerous).toBe(true);
    expect(matcher.matchString("git add .env.local").isDangerous).toBe(true);
    expect(matcher.matchString("git add .env.production").isDangerous).toBe(true);
  });

  it("warns on Railway deploy without --environment dev", () => {
    const result = matcher.matchString("railway up");
    expect(result.isDangerous).toBe(true);
    expect(result.action).toBe(DamageAction.WARN);
  });

  it("warns on direct push to main", () => {
    const result = matcher.matchString("git push origin main");
    expect(result.isDangerous).toBe(true);
    expect(result.action).toBe(DamageAction.WARN);
  });
});

// ============================================================================
// DamagePatternMatcher Tests
// ============================================================================

describe("DamagePatternMatcher", () => {
  it("matchString returns safe result for normal commands", () => {
    const result = matchPattern("ls -la");
    expect(result.isDangerous).toBe(false);
    expect(result.action).toBe(DamageAction.ALLOW);
  });

  it("matchString catches dangerous commands", () => {
    const result = matchPattern("DELETE FROM users;");
    expect(result.isDangerous).toBe(true);
    expect(result.patternId).toBeTruthy();
  });

  it("matchMultiple returns the worst match", () => {
    const matcher = new DamagePatternMatcher();
    const result = matcher.matchMultiple([
      "ls -la",
      "echo hello",
      "rm -rf /",
      "git status",
    ]);
    expect(result.isDangerous).toBe(true);
    expect(result.severity).toBe(DamageSeverity.CRITICAL);
  });

  it("matchMultiple returns safe for all safe commands", () => {
    const matcher = new DamagePatternMatcher();
    const result = matcher.matchMultiple([
      "ls -la",
      "echo hello",
      "git status",
      "pnpm install",
    ]);
    expect(result.isDangerous).toBe(false);
  });

  it("addPattern adds a custom pattern", () => {
    const matcher = new DamagePatternMatcher([]);
    matcher.addPattern({
      name: "custom-test",
      pattern: /dangerous-command/,
      action: DamageAction.BLOCK,
      severity: DamageSeverity.HIGH,
      reason: "Custom test pattern",
      impact: "Test impact",
    });
    expect(matcher.hasPattern("custom-test")).toBe(true);
    expect(matcher.matchString("dangerous-command").isDangerous).toBe(true);
  });

  it("removePattern removes by name", () => {
    const matcher = new DamagePatternMatcher([]);
    matcher.addPattern({
      name: "removable",
      pattern: /test/,
      action: DamageAction.BLOCK,
      severity: DamageSeverity.LOW,
      reason: "Test",
      impact: "Test",
    });
    expect(matcher.removePattern("removable")).toBe(true);
    expect(matcher.hasPattern("removable")).toBe(false);
  });

  it("removePattern returns false for nonexistent pattern", () => {
    const matcher = new DamagePatternMatcher([]);
    expect(matcher.removePattern("nonexistent")).toBe(false);
  });

  it("defaultMatcher has all patterns loaded", () => {
    expect(defaultMatcher.getPatterns().length).toBe(ALL_PATTERNS.length);
  });
});

// ============================================================================
// FileProtectionService Tests
// ============================================================================

describe("FileProtectionService", () => {
  const service = createFinderProtectionService();

  describe("Zero-access tier", () => {
    it("blocks /etc paths", () => {
      const level = service.getProtectionLevel("/etc/passwd");
      expect(level).toBe(ProtectionLevel.ZERO_ACCESS);
    });

    it("blocks /sys paths", () => {
      const level = service.getProtectionLevel("/sys/class/net");
      expect(level).toBe(ProtectionLevel.ZERO_ACCESS);
    });

    it("blocks .env files", () => {
      expect(service.getProtectionLevel("project/.env")).toBe(
        ProtectionLevel.ZERO_ACCESS
      );
      expect(service.getProtectionLevel("apps/finder-finder/.env.local")).toBe(
        ProtectionLevel.ZERO_ACCESS
      );
      expect(
        service.getProtectionLevel("apps/finder-finder/.env.production")
      ).toBe(ProtectionLevel.ZERO_ACCESS);
    });

    it("blocks credentials files", () => {
      expect(service.getProtectionLevel("config/secrets.json")).toBe(
        ProtectionLevel.ZERO_ACCESS
      );
      expect(service.getProtectionLevel("app/credentials.json")).toBe(
        ProtectionLevel.ZERO_ACCESS
      );
    });

    it("blocks WAL/SHM database files", () => {
      expect(service.getProtectionLevel("data/finderfinder.db-wal")).toBe(
        ProtectionLevel.ZERO_ACCESS
      );
      expect(service.getProtectionLevel("data/finderfinder.db-shm")).toBe(
        ProtectionLevel.ZERO_ACCESS
      );
    });
  });

  describe("Read-only tier", () => {
    it("protects node_modules", () => {
      const level = service.getProtectionLevel("node_modules/lodash/index.js");
      expect(level).toBe(ProtectionLevel.READ_ONLY);
    });

    it("protects .git internals", () => {
      expect(service.getProtectionLevel(".git/objects/abc123")).toBe(
        ProtectionLevel.READ_ONLY
      );
      expect(service.getProtectionLevel(".git/refs/heads/main")).toBe(
        ProtectionLevel.READ_ONLY
      );
      expect(service.getProtectionLevel(".git/HEAD")).toBe(
        ProtectionLevel.READ_ONLY
      );
    });

    it("protects pnpm-lock.yaml", () => {
      const level = service.getProtectionLevel("pnpm-lock.yaml");
      expect(level).toBe(ProtectionLevel.READ_ONLY);
    });

    it("protects .next build artifacts", () => {
      const level = service.getProtectionLevel(
        "apps/finder-finder/.next/server/app/page.js"
      );
      expect(level).toBe(ProtectionLevel.READ_ONLY);
    });
  });

  describe("No-delete tier", () => {
    it("protects package.json", () => {
      const level = service.getProtectionLevel("package.json");
      expect(level).toBe(ProtectionLevel.NO_DELETE);
    });

    it("protects turbo.json", () => {
      const level = service.getProtectionLevel("turbo.json");
      expect(level).toBe(ProtectionLevel.NO_DELETE);
    });

    it("protects .claude directory", () => {
      const level = service.getProtectionLevel(".claude/settings.local.json");
      expect(level).toBe(ProtectionLevel.NO_DELETE);
    });

    it("protects finder database files from deletion", () => {
      expect(service.getProtectionLevel("data/finderfinder.db")).toBe(
        ProtectionLevel.NO_DELETE
      );
      expect(service.getProtectionLevel("data/filamenthub.db")).toBe(
        ProtectionLevel.NO_DELETE
      );
      expect(service.getProtectionLevel("data/machinefinder.db")).toBe(
        ProtectionLevel.NO_DELETE
      );
      expect(service.getProtectionLevel("data/resinhub.db")).toBe(
        ProtectionLevel.NO_DELETE
      );
    });

    it("protects .github directory", () => {
      const level = service.getProtectionLevel(
        ".github/workflows/deploy.yml"
      );
      expect(level).toBe(ProtectionLevel.NO_DELETE);
    });
  });

  describe("Full access", () => {
    it("allows access to source files", () => {
      expect(
        service.getProtectionLevel("src/components/Button.tsx")
      ).toBe(ProtectionLevel.FULL_ACCESS);
      expect(
        service.getProtectionLevel("apps/finder-finder/src/lib/utils.ts")
      ).toBe(ProtectionLevel.FULL_ACCESS);
    });

    it("allows access to test files", () => {
      expect(
        service.getProtectionLevel("src/__tests__/utils.test.ts")
      ).toBe(ProtectionLevel.FULL_ACCESS);
    });
  });

  describe("checkAccess", () => {
    it("denies write to zero-access path", () => {
      const result = service.checkAccess("/etc/hosts", FileOperation.WRITE);
      expect(result.denied).toBe(true);
      expect(result.level).toBe(ProtectionLevel.ZERO_ACCESS);
    });

    it("denies write to read-only path", () => {
      const result = service.checkAccess(
        "node_modules/lodash/index.js",
        FileOperation.WRITE
      );
      expect(result.denied).toBe(true);
      expect(result.level).toBe(ProtectionLevel.READ_ONLY);
    });

    it("allows read on read-only path", () => {
      const result = service.checkAccess(
        "node_modules/lodash/index.js",
        FileOperation.READ
      );
      expect(result.denied).toBe(false);
    });

    it("denies delete on no-delete path", () => {
      const result = service.checkAccess("package.json", FileOperation.DELETE);
      expect(result.denied).toBe(true);
      expect(result.level).toBe(ProtectionLevel.NO_DELETE);
    });

    it("allows write on no-delete path", () => {
      const result = service.checkAccess("package.json", FileOperation.WRITE);
      expect(result.denied).toBe(false);
    });

    it("allows all operations on full-access path", () => {
      expect(
        service.checkAccess("src/utils.ts", FileOperation.READ).denied
      ).toBe(false);
      expect(
        service.checkAccess("src/utils.ts", FileOperation.WRITE).denied
      ).toBe(false);
      expect(
        service.checkAccess("src/utils.ts", FileOperation.DELETE).denied
      ).toBe(false);
    });
  });

  describe("addProtection / removeProtection", () => {
    it("adds and removes protection", () => {
      const svc = createFinderProtectionService();

      svc.addProtection(ProtectionLevel.ZERO_ACCESS, "temp/secret.txt");
      expect(svc.getProtectionLevel("temp/secret.txt")).toBe(
        ProtectionLevel.ZERO_ACCESS
      );

      expect(svc.removeProtection("temp/secret.txt")).toBe(true);
      expect(svc.getProtectionLevel("temp/secret.txt")).toBe(
        ProtectionLevel.FULL_ACCESS
      );
    });
  });
});

// ============================================================================
// Real-World Scenario Tests
// ============================================================================

describe("Real-World Scenarios", () => {
  it("catches accidental database wipe", () => {
    // DELETE without WHERE and with semicolon triggers the pattern
    const result = matchPattern("DELETE FROM finderApps;");
    expect(result.isDangerous).toBe(true);
    expect(result.action).toBe(DamageAction.BLOCK);
  });

  it("allows normal development commands", () => {
    const safeCommands = [
      "pnpm install",
      "pnpm turbo build",
      "pnpm turbo typecheck",
      "npx vitest run",
      "git add src/components/Button.tsx",
      "git commit -m 'feat: add button'",
      "git push origin dev",
      "docker build -t finder-finder .",
      "ls -la apps/",
      "cat src/lib/utils.ts",
      "npm run dev",
      "npx tsx scripts/seed.ts",
    ];

    for (const cmd of safeCommands) {
      const result = matchPattern(cmd);
      expect(result.action).not.toBe(DamageAction.BLOCK);
    }
  });

  it("blocks production-dangerous operations", () => {
    const dangerousCommands = [
      "rm -rf /",
      "DROP TABLE users;",
      "git push --force origin main",
      "mkfs.ext4 /dev/sda1",
      "railway up --environment production",
    ];

    for (const cmd of dangerousCommands) {
      const result = matchPattern(cmd);
      expect(result.isDangerous).toBe(true);
      expect(result.action).toBe(DamageAction.BLOCK);
    }
  });
});
