// ---------------------------------------------------------------------------
// @mw/devtools-manager — DevToolsManagerClient SDK
// ---------------------------------------------------------------------------
// HTTP client for communicating with the devtools-manager control plane.
// Used by consuming repos (feedback-starter, finder, etc.) to submit
// browser tasks, manage the Chrome pool, and retrieve results.
// ---------------------------------------------------------------------------

import type {
  BrowserTask,
  ChromeInstance,
  ControlPlaneHealth,
  DevToolsClientConfig,
  ScreenshotResult,
  SubmitTaskResponse,
  TaskResult,
} from "./types.js";

export class DevToolsManagerClient {
  private baseUrl: string;
  private secret?: string;
  private timeout: number;

  constructor(config: DevToolsClientConfig) {
    this.baseUrl = config.controlPlaneUrl.replace(/\/+$/, "");
    this.secret = config.secret;
    this.timeout = config.requestTimeout ?? 60_000;
  }

  // ---- Health ----

  async health(): Promise<ControlPlaneHealth> {
    return this.get<ControlPlaneHealth>("/health");
  }

  // ---- Instance Management ----

  async getPool(): Promise<ChromeInstance[]> {
    return this.get<ChromeInstance[]>("/instances");
  }

  async requestInstance(id?: string): Promise<ChromeInstance> {
    return this.post<ChromeInstance>("/instances", id ? { id } : undefined);
  }

  async releaseInstance(instanceId: string): Promise<void> {
    await this.post(`/instances/${instanceId}/release`);
  }

  async removeInstance(instanceId: string): Promise<void> {
    await this.del(`/instances/${instanceId}`);
  }

  async scalePool(count: number): Promise<ChromeInstance[]> {
    return this.post<ChromeInstance[]>("/scale", { target: count });
  }

  // ---- Task Execution ----

  async submitTask(task: BrowserTask): Promise<SubmitTaskResponse> {
    return this.post<SubmitTaskResponse>("/tasks", task);
  }

  async submitBatch(tasks: BrowserTask[]): Promise<SubmitTaskResponse[]> {
    return this.post<SubmitTaskResponse[]>("/tasks/batch", { tasks });
  }

  async getTaskResult(taskId: string): Promise<TaskResult | null> {
    try {
      return await this.get<TaskResult>(`/tasks/${taskId}`);
    } catch (err) {
      if (err instanceof DevToolsApiError && err.status === 404) {
        return null;
      }
      throw err;
    }
  }

  async cancelTask(taskId: string): Promise<boolean> {
    const res = await this.del<{ cancelled: boolean }>(`/tasks/${taskId}`);
    return res.cancelled;
  }

  // ---- Convenience ----

  /**
   * Take a single screenshot of a URL. Shorthand for submitting a
   * navigate + screenshot task and polling for the result.
   */
  async screenshot(
    url: string,
    options?: {
      key?: string;
      selector?: string;
      fullPage?: boolean;
      waitMs?: number;
      pollIntervalMs?: number;
      timeoutMs?: number;
    },
  ): Promise<ScreenshotResult> {
    const { task } = await import("./task-dsl.js");
    const key = options?.key ?? "screenshot";
    const builder = task(`Screenshot: ${url}`)
      .navigate(url, "load");

    if (options?.waitMs) {
      builder.waitMs(options.waitMs);
    }

    builder.screenshot(key, {
      selector: options?.selector,
      fullPage: options?.fullPage,
    });

    const browserTask = builder.withTimeout(options?.timeoutMs ?? 30_000).build();
    const submitted = await this.submitTask(browserTask);

    return this.pollForScreenshot(submitted.taskId, key, {
      pollIntervalMs: options?.pollIntervalMs ?? 1000,
      timeoutMs: options?.timeoutMs ?? 30_000,
    });
  }

  /**
   * Submit multiple tasks and wait for all results.
   */
  async runChecklist(tasks: BrowserTask[]): Promise<TaskResult[]> {
    const submissions = await this.submitBatch(tasks);
    const results: TaskResult[] = [];

    for (const sub of submissions) {
      const result = await this.pollForResult(sub.taskId, {
        pollIntervalMs: 1000,
        timeoutMs: 120_000,
      });
      results.push(result);
    }

    return results;
  }

  // ---- Polling Helpers ----

  private async pollForResult(
    taskId: string,
    opts: { pollIntervalMs: number; timeoutMs: number },
  ): Promise<TaskResult> {
    const deadline = Date.now() + opts.timeoutMs;

    while (Date.now() < deadline) {
      const result = await this.getTaskResult(taskId);
      if (result && (result.status === "completed" || result.status === "failed" || result.status === "timeout")) {
        return result;
      }
      await sleep(opts.pollIntervalMs);
    }

    throw new DevToolsApiError(`Polling timeout for task ${taskId}`, 408);
  }

  private async pollForScreenshot(
    taskId: string,
    key: string,
    opts: { pollIntervalMs: number; timeoutMs: number },
  ): Promise<ScreenshotResult> {
    const result = await this.pollForResult(taskId, opts);

    if (result.status !== "completed") {
      const errorMsg = result.errors.map((e) => e.message).join("; ");
      throw new DevToolsApiError(
        `Task ${taskId} ${result.status}: ${errorMsg}`,
        500,
      );
    }

    const screenshot = result.screenshots.find((s) => s.key === key);
    if (!screenshot) {
      throw new DevToolsApiError(
        `Screenshot key "${key}" not found in task ${taskId} results`,
        404,
      );
    }

    return screenshot;
  }

  // ---- HTTP Helpers ----

  private async get<T>(path: string): Promise<T> {
    return this.request<T>("GET", path);
  }

  private async post<T>(path: string, body?: unknown): Promise<T> {
    return this.request<T>("POST", path, body);
  }

  private async del<T>(path: string): Promise<T> {
    return this.request<T>("DELETE", path);
  }

  private async request<T>(method: string, path: string, body?: unknown): Promise<T> {
    const url = `${this.baseUrl}${path}`;
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };

    if (this.secret) {
      headers["Authorization"] = `Bearer ${this.secret}`;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeout);

    try {
      const res = await fetch(url, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
        signal: controller.signal,
      });

      if (!res.ok) {
        const text = await res.text().catch(() => "");
        throw new DevToolsApiError(
          `${method} ${path} failed (${res.status}): ${text}`,
          res.status,
        );
      }

      return (await res.json()) as T;
    } catch (err) {
      if (err instanceof DevToolsApiError) throw err;
      if (err instanceof Error && err.name === "AbortError") {
        throw new DevToolsApiError(`Request timeout: ${method} ${path}`, 408);
      }
      throw new DevToolsApiError(
        `Request failed: ${method} ${path}: ${err instanceof Error ? err.message : String(err)}`,
        0,
      );
    } finally {
      clearTimeout(timer);
    }
  }
}

export class DevToolsApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "DevToolsApiError";
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
