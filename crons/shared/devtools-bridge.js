/**
 * @module devtools-bridge
 * @description Wraps the DevTools Manager HTTP API for browser-tier crons.
 * Returns null from createDevToolsBridge() if the control plane is unreachable.
 */

const DEFAULT_BASE_URL = 'http://localhost:3050';
const HEALTH_CACHE_TTL = 60_000;
const POLL_INTERVAL = 2_000;
const DEFAULT_TIMEOUT = 60_000;

/** @typedef {{ baseUrl?: string, secret?: string, timeout?: number }} DevToolsBridgeConfig */
/** @typedef {{ id: string, status: string, result: Object, error?: Object }} TaskResult */
/** @typedef {{ id: string, status: string, report: Object, error?: Object }} AgentReport */

/**
 * Create a DevToolsBridge instance or return null if unreachable.
 * Methods: isAvailable, submitTask, submitBatchTasks, submitAgentTask,
 * takeScreenshot, collectNetworkRequests, registerCronExecution.
 * @param {DevToolsBridgeConfig} [config]
 * @returns {Promise<Object|null>}
 */
export async function createDevToolsBridge(config = {}) {
  const baseUrl = (config.baseUrl || DEFAULT_BASE_URL).replace(/\/$/, '');
  const secret = config.secret || null;
  const defaultTimeout = config.timeout || DEFAULT_TIMEOUT;

  /** @type {{ available: boolean, checkedAt: number }} */
  let healthCache = { available: false, checkedAt: 0 };

  /**
   * Build fetch headers.
   * @returns {Record<string, string>}
   */
  function headers() {
    /** @type {Record<string, string>} */
    const h = { 'Content-Type': 'application/json' };
    if (secret) h['X-Auth-Secret'] = secret;
    return h;
  }

  /**
   * Safe fetch wrapper -- returns null on network errors.
   * @param {string} path
   * @param {RequestInit} [init]
   * @returns {Promise<Response|null>}
   */
  async function safeFetch(path, init) {
    try {
      return await fetch(`${baseUrl}${path}`, { ...init, headers: headers() });
    } catch {
      return null;
    }
  }

  /**
   * Poll a task endpoint until completed or timed out.
   * @param {string} pollUrl  - e.g. /tasks/:id or /agent/tasks/:id
   * @param {number} timeout
   * @returns {Promise<Object>}
   */
  async function pollUntilDone(pollUrl, timeout) {
    const deadline = Date.now() + timeout;

    while (Date.now() < deadline) {
      const res = await safeFetch(pollUrl);
      if (!res) throw new Error(`Lost connection while polling ${pollUrl}`);

      const body = await res.json();
      if (body.status === 'completed' || body.status === 'failed') return body;

      await new Promise((r) => setTimeout(r, POLL_INTERVAL));
    }

    throw new Error(`Task polling timed out after ${timeout}ms: ${pollUrl}`);
  }

  // --- Initial reachability check ---
  const initialRes = await safeFetch('/health');
  if (!initialRes || !initialRes.ok) return null;

  healthCache = { available: true, checkedAt: Date.now() };

  /** @type {DevToolsBridge} */
  const bridge = {
    async isAvailable() {
      if (Date.now() - healthCache.checkedAt < HEALTH_CACHE_TTL) {
        return healthCache.available;
      }
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 5_000);
        const res = await fetch(`${baseUrl}/health`, {
          signal: controller.signal,
          headers: headers(),
        });
        clearTimeout(timer);
        healthCache = { available: res.ok, checkedAt: Date.now() };
      } catch {
        healthCache = { available: false, checkedAt: Date.now() };
      }
      return healthCache.available;
    },

    async submitTask(steps, opts = {}) {
      const timeout = opts.timeout || defaultTimeout;
      const res = await safeFetch('/tasks', {
        method: 'POST',
        body: JSON.stringify({ steps, ...opts }),
      });
      if (!res || !res.ok) {
        const text = res ? await res.text() : 'unreachable';
        throw new Error(`POST /tasks failed: ${text}`);
      }
      const { id } = await res.json();
      return /** @type {TaskResult} */ (await pollUntilDone(`/tasks/${id}`, timeout));
    },

    async submitBatchTasks(tasks) {
      const res = await safeFetch('/tasks/batch', {
        method: 'POST',
        body: JSON.stringify({ tasks }),
      });
      if (!res || !res.ok) {
        const text = res ? await res.text() : 'unreachable';
        throw new Error(`POST /tasks/batch failed: ${text}`);
      }
      return /** @type {TaskResult[]} */ (await res.json());
    },

    async submitAgentTask(plan, opts = {}) {
      const timeout = opts.timeout || defaultTimeout;
      const res = await safeFetch('/agent/tasks', {
        method: 'POST',
        body: JSON.stringify({ plan, ...opts }),
      });
      if (!res || !res.ok) {
        const text = res ? await res.text() : 'unreachable';
        throw new Error(`POST /agent/tasks failed: ${text}`);
      }
      const { id } = await res.json();
      return /** @type {AgentReport} */ (await pollUntilDone(`/agent/tasks/${id}`, timeout));
    },

    async takeScreenshot(url, opts = {}) {
      const steps = [
        { action: 'navigate', url, waitFor: 'load' },
        { action: 'screenshot', outputKey: opts.outputKey || 'screenshot', fullPage: opts.fullPage ?? true },
      ];
      const result = await bridge.submitTask(steps, { timeout: opts.timeout });
      const shot = result.result?.screenshot || {};
      return { path: shot.path || '', width: shot.width || 0, height: shot.height || 0 };
    },

    async collectNetworkRequests(url) {
      const steps = [
        { action: 'navigate', url, waitFor: 'load' },
        { action: 'network-collect' },
      ];
      const result = await bridge.submitTask(steps);
      return Array.isArray(result.result?.networkRequests) ? result.result.networkRequests : [];
    },

    /**
     * Register a cron execution result with the devtools-manager cron coordinator.
     * @param {string} cronId - Job ID from registry.yaml
     * @param {Object} result - CronResult from the cron module
     */
    async registerCronExecution(cronId, result) {
      try {
        await safeFetch(`/crons/jobs/${cronId}/trigger`, {
          method: 'POST',
          body: JSON.stringify({ trigger: 'webhook', result }),
        });
      } catch {
        // Gracefully swallow -- coordinator may not be running
      }
    },

    /**
     * Import cron jobs into the devtools-manager scheduler.
     * @param {Array<Object>} jobs - Array of CronJob definitions
     * @returns {Promise<{ imported: number, skipped: number, total: number } | null>}
     */
    async importCronJobs(jobs) {
      const res = await safeFetch('/crons/import', {
        method: 'POST',
        body: JSON.stringify({ jobs }),
      });
      if (!res || !res.ok) return null;
      return /** @type {{ imported: number, skipped: number, total: number }} */ (await res.json());
    },

    /**
     * Get cron dashboard from devtools-manager.
     * @returns {Promise<Object|null>}
     */
    async getCronDashboard() {
      const res = await safeFetch('/crons/dashboard');
      if (!res || !res.ok) return null;
      return await res.json();
    },

    /**
     * Get cron stats from devtools-manager.
     * @returns {Promise<Object|null>}
     */
    async getCronStats() {
      const res = await safeFetch('/crons/stats');
      if (!res || !res.ok) return null;
      return await res.json();
    },

    /**
     * List cron runs, optionally filtered by job or tier.
     * @param {{ jobId?: string, tier?: string, limit?: number }} [opts]
     * @returns {Promise<Array<Object>|null>}
     */
    async listCronRuns(opts = {}) {
      const params = new URLSearchParams();
      if (opts.jobId) params.set('jobId', opts.jobId);
      if (opts.tier) params.set('tier', opts.tier);
      if (opts.limit) params.set('limit', String(opts.limit));
      const qs = params.toString();
      const res = await safeFetch(`/crons/runs${qs ? `?${qs}` : ''}`);
      if (!res || !res.ok) return null;
      return /** @type {Array<Object>} */ (await res.json());
    },
  };

  return bridge;
}
