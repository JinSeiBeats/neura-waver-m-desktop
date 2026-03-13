/**
 * @module port-conflict
 * @description Detects duplicate port assignments and invalid port ranges
 * across the ecosystem. Reads the canonical port registry from ecosystem.json,
 * checks for conflicts between reserved ports and per-repo services, and
 * scans actual repo files (package.json, Dockerfiles, docker-compose) for
 * drift between declared and actual port assignments.
 * Tier: heuristic (JSON + file scanning)
 */

import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';

/**
 * @typedef {Object} PortEntry
 * @property {string} name   - Service name
 * @property {number|null} port - Assigned port (null if unassigned)
 * @property {string} source - Origin: "reserved" or repo key
 * @property {string} ecosystem - Ecosystem name or "system"
 */

/**
 * Collect all port assignments from ecosystem.json.
 *
 * @param {object} registry - Parsed ecosystem.json
 * @returns {{ ports: PortEntry[], reservedPorts: Set<number>, validRange: {min: number, max: number} }}
 */
function collectAllPorts(registry) {
  /** @type {PortEntry[]} */
  const ports = [];
  const reservedPorts = new Set();
  const validRange = registry.portRegistry?.validRange ?? { min: 3000, max: 3999 };

  // Collect reserved ports
  for (const entry of registry.portRegistry?.reserved ?? []) {
    ports.push({
      name: entry.name,
      port: entry.port,
      source: 'reserved',
      ecosystem: entry.owner ?? 'system',
    });
    reservedPorts.add(entry.port);
  }

  // Collect per-repo service ports
  for (const [ecoName, eco] of Object.entries(registry.ecosystems ?? {})) {
    for (const [repoName, repo] of Object.entries(eco.repos ?? {})) {
      const services = repo.infrastructure?.services;
      if (!Array.isArray(services)) continue;

      for (const svc of services) {
        if (typeof svc === 'object' && svc !== null) {
          ports.push({
            name: svc.name,
            port: svc.port ?? null,
            source: repoName,
            ecosystem: ecoName,
          });
        } else if (typeof svc === 'string') {
          ports.push({
            name: svc,
            port: null,
            source: repoName,
            ecosystem: ecoName,
          });
        }
      }
    }
  }

  return { ports, reservedPorts, validRange };
}

/**
 * Find duplicate port assignments, excluding shared reserved ports.
 *
 * @param {PortEntry[]} ports
 * @param {Set<number>} reservedPorts
 * @returns {Map<number, PortEntry[]>} Port -> conflicting entries (only non-reserved duplicates)
 */
function findDuplicates(ports, reservedPorts) {
  /** @type {Map<number, PortEntry[]>} */
  const byPort = new Map();

  for (const entry of ports) {
    if (entry.port === null) continue;
    if (!byPort.has(entry.port)) byPort.set(entry.port, []);
    byPort.get(entry.port).push(entry);
  }

  /** @type {Map<number, PortEntry[]>} */
  const conflicts = new Map();

  for (const [port, entries] of byPort) {
    if (entries.length < 2) continue;

    // If this port is reserved, only flag if non-reserved entries also claim it
    // with a different service name (same name = intentional shared reference)
    if (reservedPorts.has(port)) {
      const uniqueNames = new Set(entries.map(e => e.name));
      if (uniqueNames.size <= 1) continue; // same service, shared reference
    }

    conflicts.set(port, entries);
  }

  return conflicts;
}

/**
 * Find ports outside the valid range.
 *
 * @param {PortEntry[]} ports
 * @param {{ min: number, max: number }} range
 * @returns {PortEntry[]}
 */
function findOutOfRange(ports, range) {
  return ports.filter(e => e.port !== null && (e.port < range.min || e.port > range.max));
}

/**
 * Find services with no assigned port.
 *
 * @param {PortEntry[]} ports
 * @returns {PortEntry[]}
 */
function findUnassigned(ports) {
  return ports.filter(e => e.port === null);
}

/**
 * @typedef {Object} ActualPortEntry
 * @property {number} port     - Port number found in the file
 * @property {string} file     - Relative file path within the repo
 * @property {string} context  - How the port was specified (--port, ENV PORT, docker-compose)
 */

/**
 * Extract port from a package.json dev/start script's --port or -p flag.
 * @param {string} script
 * @returns {number|null}
 */
function extractPortFromScript(script) {
  const match = script.match(/(?:--port|-p)\s+(\d{4,5})/);
  return match ? parseInt(match[1], 10) : null;
}

/**
 * Scan a single repo for actual port assignments in config files.
 * Reads package.json dev scripts, Dockerfiles (ENV PORT=), and docker-compose port mappings.
 *
 * @param {string} repoPath - Absolute path to the repo root
 * @returns {ActualPortEntry[]}
 */
function scanRepoForPorts(repoPath) {
  /** @type {ActualPortEntry[]} */
  const found = [];

  // Scan apps/*/package.json for --port flags
  const appsDir = join(repoPath, 'apps');
  if (existsSync(appsDir)) {
    try {
      for (const appName of readdirSync(appsDir, { withFileTypes: true })) {
        if (!appName.isDirectory()) continue;
        const pkgPath = join(appsDir, appName.name, 'package.json');
        if (!existsSync(pkgPath)) continue;

        try {
          const pkg = JSON.parse(readFileSync(pkgPath, 'utf-8'));
          for (const scriptName of ['dev', 'start']) {
            const script = pkg.scripts?.[scriptName];
            if (!script) continue;
            const port = extractPortFromScript(script);
            if (port) {
              found.push({
                port,
                file: `apps/${appName.name}/package.json`,
                context: `scripts.${scriptName}: "${script}"`,
              });
              break; // Only report one port per app
            }
          }
        } catch { /* malformed JSON, skip */ }
      }
    } catch { /* can't read apps dir */ }
  }

  // Scan for Dockerfiles with ENV PORT= or EXPOSE
  const dockerfilePatterns = [
    { dir: appsDir, recursive: true },
    { dir: repoPath, recursive: false },
  ];

  for (const { dir, recursive } of dockerfilePatterns) {
    if (!existsSync(dir)) continue;
    try {
      const entries = recursive && existsSync(dir)
        ? readdirSync(dir, { withFileTypes: true })
        : [];

      const dirsToScan = recursive
        ? entries.filter(e => e.isDirectory()).map(e => join(dir, e.name))
        : [dir];

      for (const scanDir of dirsToScan) {
        for (const fname of ['Dockerfile', 'Dockerfile.dev', 'Dockerfile.worker']) {
          const dockerPath = join(scanDir, fname);
          if (!existsSync(dockerPath)) continue;

          try {
            const content = readFileSync(dockerPath, 'utf-8');
            const envMatch = content.match(/ENV\s+PORT[=\s]+(\d{4,5})/);
            if (envMatch) {
              found.push({
                port: parseInt(envMatch[1], 10),
                file: relative(repoPath, dockerPath),
                context: `ENV PORT=${envMatch[1]}`,
              });
            }
          } catch { /* can't read file */ }
        }
      }
    } catch { /* can't list dir */ }
  }

  // Scan docker-compose files for host port mappings
  for (const composeName of ['docker-compose.yml', 'docker-compose.yaml', 'docker-compose.dev.yml']) {
    const composePath = join(repoPath, composeName);
    if (!existsSync(composePath)) continue;

    try {
      const content = readFileSync(composePath, 'utf-8');
      // Match port mappings like "4001:3000" or "4001:4001" — capture host port
      const portMappings = content.matchAll(/-\s*"?(\d{4,5}):(\d{4,5})"?/g);
      for (const match of portMappings) {
        found.push({
          port: parseInt(match[1], 10),
          file: composeName,
          context: `port mapping ${match[1]}:${match[2]}`,
        });
      }
    } catch { /* can't read file */ }
  }

  // Scan root package.json too
  const rootPkgPath = join(repoPath, 'package.json');
  if (existsSync(rootPkgPath)) {
    try {
      const pkg = JSON.parse(readFileSync(rootPkgPath, 'utf-8'));
      for (const scriptName of ['dev', 'start']) {
        const script = pkg.scripts?.[scriptName];
        if (!script) continue;
        const port = extractPortFromScript(script);
        if (port) {
          found.push({
            port,
            file: 'package.json',
            context: `scripts.${scriptName}: "${script}"`,
          });
        }
      }
    } catch { /* malformed JSON */ }
  }

  return found;
}

/**
 * Compare declared ports (from ecosystem.json services) against actual ports
 * found on disk. Returns drift entries where actual != declared.
 *
 * @param {PortEntry[]} declaredPorts - Ports from ecosystem.json
 * @param {Object[]} repos - Repos from ecosystem iterator (with diskPath)
 * @param {object} registry - Parsed ecosystem.json
 * @param {Function} log
 * @returns {{ drifts: Array<{repo: string, ecosystem: string, service: string, declared: number, actual: number[], files: string[]}>, undeclaredPorts: Array<{repo: string, ecosystem: string, port: number, file: string}> }}
 */
function detectDrift(declaredPorts, repos, registry, log) {
  /** @type {Array<{repo: string, ecosystem: string, service: string, declared: number, actual: number[], files: string[]}>} */
  const drifts = [];
  /** @type {Array<{repo: string, ecosystem: string, port: number, file: string}>} */
  const undeclaredPorts = [];

  for (const repo of repos) {
    if (!repo.diskPath || !existsSync(repo.diskPath)) continue;

    const actualPorts = scanRepoForPorts(repo.diskPath);
    if (actualPorts.length === 0) continue;

    log(`  ${repo.name}: ${actualPorts.length} ports found on disk`);

    // Get declared ports for this repo
    const repoDeclared = declaredPorts.filter(p => p.source === repo.name);
    const declaredPortSet = new Set(repoDeclared.map(p => p.port).filter(Boolean));

    // Check for undeclared ports (on disk but not in ecosystem.json)
    const actualPortSet = new Set(actualPorts.map(p => p.port));
    for (const entry of actualPorts) {
      if (!declaredPortSet.has(entry.port)) {
        // Check if it's in the valid range — only flag ports in our managed range
        const range = registry.portRegistry?.validRange;
        if (range && entry.port >= range.min && entry.port <= range.max) {
          undeclaredPorts.push({
            repo: repo.name,
            ecosystem: repo.ecosystem,
            port: entry.port,
            file: entry.file,
          });
        }
      }
    }

    // Check for declared ports not found on disk (potential drift)
    for (const declared of repoDeclared) {
      if (declared.port === null) continue;
      if (!actualPortSet.has(declared.port)) {
        // This declared port wasn't found in any scanned file
        const closestActual = actualPorts
          .map(a => a.port)
          .filter(p => !declaredPortSet.has(p));

        if (closestActual.length > 0) {
          drifts.push({
            repo: repo.name,
            ecosystem: repo.ecosystem,
            service: declared.name,
            declared: declared.port,
            actual: [...new Set(closestActual)],
            files: actualPorts.filter(a => closestActual.includes(a.port)).map(a => a.file),
          });
        }
      }
    }
  }

  return { drifts, undeclaredPorts };
}

/** @type {import('../shared/cron-module.js').CronModule} */
export default {
  name: 'port-conflict',
  schedule: '0 1 * * *',
  tier: 'heuristic',

  async run(ctx) {
    const { root, repos, state, log } = ctx;

    // Load ecosystem.json directly (we need portRegistry + all services)
    const registryPath = join(root, 'ecosystem.json');
    const registry = JSON.parse(readFileSync(registryPath, 'utf-8'));

    const { ports, reservedPorts, validRange } = collectAllPorts(registry);
    log(`Collected ${ports.length} port entries (${reservedPorts.size} reserved)`);

    // --- Phase 1: Registry checks (ecosystem.json internal consistency) ---
    const duplicates = findDuplicates(ports, reservedPorts);
    const outOfRange = findOutOfRange(ports, validRange);
    const unassigned = findUnassigned(ports);

    log(`Duplicates: ${duplicates.size}, Out-of-range: ${outOfRange.length}, Unassigned: ${unassigned.length}`);

    // Validate per-ecosystem range boundaries
    const ranges = registry.portRegistry?.ranges ?? {};
    const rangeViolations = [];
    for (const entry of ports) {
      if (entry.port === null || entry.source === 'reserved') continue;
      const ecoRange = ranges[entry.ecosystem];
      if (ecoRange && (entry.port < ecoRange.min || entry.port > ecoRange.max)) {
        rangeViolations.push({
          name: entry.name,
          port: entry.port,
          ecosystem: entry.ecosystem,
          range: ecoRange,
        });
      }
    }

    // --- Phase 2: Drift detection (scan actual repo files) ---
    log('Scanning repos for port drift...');
    const { drifts, undeclaredPorts } = detectDrift(ports, repos, registry, log);
    log(`Drift: ${drifts.length} mismatches, ${undeclaredPorts.length} undeclared ports`);

    // --- Build findings ---
    /** @type {Array<{severity: string, message: string}>} */
    const findings = [];

    for (const [port, entries] of duplicates) {
      const services = entries.map(e => `${e.ecosystem}/${e.name}`).join(', ');
      findings.push({
        severity: 'critical',
        message: `Port ${port} claimed by multiple services: ${services}`,
      });
    }

    for (const entry of outOfRange) {
      findings.push({
        severity: 'warning',
        message: `[${entry.ecosystem}/${entry.name}] port ${entry.port} outside valid range ${validRange.min}-${validRange.max}`,
      });
    }

    for (const v of rangeViolations) {
      findings.push({
        severity: 'warning',
        message: `[${v.ecosystem}/${v.name}] port ${v.port} outside ecosystem range ${v.range.min}-${v.range.max}`,
      });
    }

    for (const entry of unassigned) {
      findings.push({
        severity: 'warning',
        message: `[${entry.ecosystem}/${entry.name}] no port assigned (source: ${entry.source})`,
      });
    }

    for (const drift of drifts) {
      findings.push({
        severity: 'critical',
        message: `[${drift.ecosystem}/${drift.service}] port drift: declared ${drift.declared}, actual ${drift.actual.join(',')} in ${drift.files.join(', ')}`,
      });
    }

    for (const u of undeclaredPorts) {
      findings.push({
        severity: 'warning',
        message: `[${u.ecosystem}/${u.repo}] undeclared port ${u.port} found in ${u.file}`,
      });
    }

    // Compare to previous state
    const prev = state.load() ?? {};
    const prevConflictCount = prev.duplicateCount ?? 0;
    const currentConflictCount = duplicates.size;

    if (currentConflictCount > prevConflictCount) {
      log(`New conflicts detected: ${currentConflictCount - prevConflictCount} new`);
    } else if (currentConflictCount < prevConflictCount) {
      log(`Conflicts resolved: ${prevConflictCount - currentConflictCount} fixed`);
    }

    // Save current state
    state.save({
      totalPorts: ports.length,
      reservedCount: reservedPorts.size,
      duplicateCount: currentConflictCount,
      outOfRangeCount: outOfRange.length,
      unassignedCount: unassigned.length,
      driftCount: drifts.length,
      undeclaredCount: undeclaredPorts.length,
      rangeViolationCount: rangeViolations.length,
      lastRun: new Date().toISOString(),
    });

    // Build port allocation table for report data
    const portMap = {};
    for (const entry of ports) {
      if (entry.port !== null) {
        portMap[entry.port] = { name: entry.name, ecosystem: entry.ecosystem, source: entry.source };
      }
    }

    const issueCount = duplicates.size + outOfRange.length + unassigned.length + drifts.length;
    const severity = duplicates.size >= 3 || drifts.length >= 3 ? 'critical'
      : issueCount > 0 ? 'warning'
      : 'ok';

    return {
      success: duplicates.size === 0 && drifts.length === 0,
      summary: `${ports.length} ports checked: ${duplicates.size} conflicts, ${outOfRange.length} out-of-range, ${unassigned.length} unassigned, ${drifts.length} drifted, ${undeclaredPorts.length} undeclared`,
      severity,
      data: {
        totalPorts: ports.length,
        reservedCount: reservedPorts.size,
        validRange,
        ranges,
        duplicates: Object.fromEntries([...duplicates].map(([port, entries]) => [
          port,
          entries.map(e => `${e.ecosystem}/${e.name} (${e.source})`),
        ])),
        outOfRange: outOfRange.map(e => ({ name: e.name, port: e.port, ecosystem: e.ecosystem })),
        rangeViolations: rangeViolations.map(v => ({ name: v.name, port: v.port, ecosystem: v.ecosystem, range: v.range })),
        unassigned: unassigned.map(e => ({ name: e.name, ecosystem: e.ecosystem, source: e.source })),
        drifts: drifts.map(d => ({ repo: d.repo, service: d.service, declared: d.declared, actual: d.actual, files: d.files })),
        undeclaredPorts,
        portMap,
      },
      findings,
    };
  },
};
