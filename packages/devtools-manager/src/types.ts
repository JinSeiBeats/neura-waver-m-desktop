// ---------------------------------------------------------------------------
// @mw/devtools-manager — Core type definitions
// ---------------------------------------------------------------------------

// ---- Chrome Instance Pool ----

export type InstanceStatus =
  | "starting"
  | "ready"
  | "busy"
  | "error"
  | "stopped";

export interface ChromeInstance {
  id: string;
  port: number;
  status: InstanceStatus;
  containerId?: string;
  currentTaskId?: string;
  createdAt: string;
  lastHealthCheck?: string;
  error?: string;
}

export interface PoolConfig {
  /** Minimum warm instances (default: 1) */
  minInstances: number;
  /** Maximum instances (default: 5) */
  maxInstances: number;
  /** Starting CDP port on host (default: 9230) */
  basePort: number;
  /** Kill idle instances after this many ms (default: 300000) */
  idleTimeoutMs: number;
  /** Docker image for browser (default: 'browserless/chrome:latest') */
  browserImage: string;
  /** Per-instance CDP connection timeout ms (default: 600000) */
  connectionTimeout: number;
  /** Per-instance max concurrent CDP sessions (default: 3) */
  maxConcurrentSessions: number;
  /** Directory for screenshot storage */
  screenshotDir: string;
  /** Docker network name (optional) */
  networkName?: string;
}

export const DEFAULT_POOL_CONFIG: PoolConfig = {
  minInstances: 1,
  maxInstances: 5,
  basePort: 9230,
  idleTimeoutMs: 300_000,
  browserImage: "browserless/chrome:latest",
  connectionTimeout: 600_000,
  maxConcurrentSessions: 3,
  screenshotDir: "./data/screenshots",
};

// ---- Browser Tasks ----

export type ScreenshotPolicy = "each-step" | "final" | "on-error" | "none";

export interface BrowserTask {
  id: string;
  name: string;
  description?: string;
  /** Assign to specific instance, or let pool pick one */
  instanceId?: string;
  steps: TaskStep[];
  screenshotPolicy: ScreenshotPolicy;
  /** Task timeout in ms */
  timeout: number;
  /** Webhook URL called on completion */
  callbackUrl?: string;
  /** Arbitrary metadata passed through to results */
  metadata?: Record<string, unknown>;
}

// ---- Task Steps (discriminated union) ----

export interface NavigateStep {
  type: "navigate";
  url: string;
  /** Wait condition: 'load' | 'domcontentloaded' | 'networkidle' */
  waitFor?: string;
}

export interface ScreenshotStep {
  type: "screenshot";
  /** Key to identify this screenshot in results */
  outputKey: string;
  /** CSS selector to screenshot (omit for full page) */
  selector?: string;
  /** Capture full scrollable page */
  fullPage?: boolean;
}

export interface ClickStep {
  type: "click";
  selector: string;
}

export interface FillStep {
  type: "fill";
  selector: string;
  value: string;
}

export interface EvaluateStep {
  type: "evaluate";
  /** JavaScript expression to evaluate in page context */
  script: string;
  /** Key to store the returned value in extractedData */
  returnAs?: string;
}

export interface WaitStep {
  type: "wait";
  /** Wait fixed milliseconds */
  ms?: number;
  /** Wait for CSS selector to appear */
  selector?: string;
  /** Wait for JS condition to be truthy */
  condition?: string;
}

export interface AssertStep {
  type: "assert";
  /** JS expression that should evaluate to truthy */
  condition: string;
  /** Error message if assertion fails */
  message?: string;
}

export interface ExtractStep {
  type: "extract";
  /** CSS selector to extract from */
  selector: string;
  /** Attribute to read (omit for textContent) */
  attribute?: string;
  /** Key to store extracted value(s) in results */
  returnAs: string;
}

export interface ConsoleCollectStep {
  type: "console-collect";
  /** Key to store console messages in results */
  returnAs: string;
}

export interface NetworkCollectStep {
  type: "network-collect";
  /** Filter by URL pattern (regex) */
  urlPattern?: string;
  /** Key to store network entries in results */
  returnAs: string;
}

export interface LighthouseStep {
  type: "lighthouse";
  /** Lighthouse categories to audit */
  categories?: Array<
    "performance" | "accessibility" | "best-practices" | "seo" | "pwa"
  >;
  /** Key to store lighthouse report in results */
  returnAs: string;
}

export interface EmulateStep {
  type: "emulate";
  /** Named device (e.g. 'iPhone 14', 'Pixel 7') */
  device?: string;
  /** Custom viewport */
  viewport?: { width: number; height: number };
}

export type TaskStep =
  | NavigateStep
  | ScreenshotStep
  | ClickStep
  | FillStep
  | EvaluateStep
  | WaitStep
  | AssertStep
  | ExtractStep
  | ConsoleCollectStep
  | NetworkCollectStep
  | LighthouseStep
  | EmulateStep;

// ---- Task Results ----

export type TaskStatus = "queued" | "running" | "completed" | "failed" | "timeout" | "cancelled";

export interface TaskResult {
  taskId: string;
  status: TaskStatus;
  instanceId: string;
  startedAt: string;
  completedAt: string;
  durationMs: number;
  screenshots: ScreenshotResult[];
  extractedData: Record<string, unknown>;
  errors: TaskError[];
  consoleMessages?: ConsoleMessage[];
  networkRequests?: NetworkRequest[];
}

export interface ScreenshotResult {
  stepIndex: number;
  key: string;
  /** Local file path to PNG */
  path: string;
  /** Optional inline base64-encoded PNG */
  base64?: string;
  width: number;
  height: number;
}

export interface TaskError {
  stepIndex: number;
  stepType: TaskStep["type"];
  message: string;
  stack?: string;
}

export interface ConsoleMessage {
  type: "log" | "warn" | "error" | "info" | "debug";
  text: string;
  timestamp: string;
  url?: string;
  lineNumber?: number;
}

export interface NetworkRequest {
  url: string;
  method: string;
  status: number;
  mimeType: string;
  durationMs: number;
  size: number;
  timestamp: string;
}

// ---- Control Plane API ----

export interface ControlPlaneHealth {
  ok: boolean;
  instances: {
    total: number;
    ready: number;
    busy: number;
    starting: number;
    error: number;
  };
  queue: {
    pending: number;
    running: number;
  };
  uptime: number;
  config: Pick<PoolConfig, "minInstances" | "maxInstances" | "basePort">;
}

export interface SubmitTaskResponse {
  taskId: string;
  queued: boolean;
  instanceId?: string;
}

// ---- Client Configuration ----

export interface DevToolsClientConfig {
  /** Control plane URL (e.g., 'http://localhost:3050') */
  controlPlaneUrl: string;
  /** Bearer token for authentication */
  secret?: string;
  /** Request timeout in ms (default: 60000) */
  requestTimeout?: number;
}
