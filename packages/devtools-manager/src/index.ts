// ---------------------------------------------------------------------------
// @mw/devtools-manager — Barrel export
// ---------------------------------------------------------------------------

// Types
export type {
  BrowserTask,
  ChromeInstance,
  ClickStep,
  ConsoleCollectStep,
  ConsoleMessage,
  ControlPlaneHealth,
  DevToolsClientConfig,
  EmulateStep,
  EvaluateStep,
  ExtractStep,
  FillStep,
  InstanceStatus,
  LighthouseStep,
  NavigateStep,
  NetworkCollectStep,
  NetworkRequest,
  PoolConfig,
  ScreenshotPolicy,
  ScreenshotResult,
  ScreenshotStep,
  SubmitTaskResponse,
  TaskError,
  TaskResult,
  TaskStatus,
  TaskStep,
  WaitStep,
  AssertStep,
} from "./types.js";

export { DEFAULT_POOL_CONFIG } from "./types.js";

// Client
export { DevToolsManagerClient, DevToolsApiError } from "./client.js";

// Task DSL
export { task, TaskBuilder } from "./task-dsl.js";

// MCP Config
export {
  generateMcpConfig,
  mergeMcpConfig,
  type McpConfig,
  type McpServerEntry,
} from "./mcp-config.js";
