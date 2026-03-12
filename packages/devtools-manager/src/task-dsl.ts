// ---------------------------------------------------------------------------
// @mw/devtools-manager — Fluent Task DSL builder
// ---------------------------------------------------------------------------

import { nanoid } from "./utils.js";
import type {
  BrowserTask,
  ScreenshotPolicy,
  TaskStep,
} from "./types.js";

/**
 * Create a new browser task with the fluent builder API.
 *
 * @example
 * ```ts
 * import { task } from '@mw/devtools-manager';
 *
 * const seoAudit = task('SEO check /products')
 *   .navigate('http://host.docker.internal:3000/products', 'networkidle')
 *   .screenshot('initial')
 *   .evaluate('document.title', 'pageTitle')
 *   .extract('img:not([alt])', 'missingAlts')
 *   .lighthouse('lhr', ['seo', 'accessibility'])
 *   .screenshot('final')
 *   .withTimeout(30000)
 *   .build();
 * ```
 */
export function task(name: string): TaskBuilder {
  return new TaskBuilder(name);
}

export class TaskBuilder {
  private _name: string;
  private _description?: string;
  private _instanceId?: string;
  private _steps: TaskStep[] = [];
  private _screenshotPolicy: ScreenshotPolicy = "none";
  private _timeout = 60_000;
  private _callbackUrl?: string;
  private _metadata?: Record<string, unknown>;

  constructor(name: string) {
    this._name = name;
  }

  /** Optional human-readable description of what this task does. */
  describe(description: string): this {
    this._description = description;
    return this;
  }

  /** Pin this task to a specific Chrome instance by ID. */
  onInstance(instanceId: string): this {
    this._instanceId = instanceId;
    return this;
  }

  // ---- Navigation & Interaction ----

  navigate(url: string, waitFor?: string): this {
    this._steps.push({ type: "navigate", url, waitFor });
    return this;
  }

  click(selector: string): this {
    this._steps.push({ type: "click", selector });
    return this;
  }

  fill(selector: string, value: string): this {
    this._steps.push({ type: "fill", selector, value });
    return this;
  }

  // ---- Screenshots ----

  screenshot(key: string, options?: { selector?: string; fullPage?: boolean }): this {
    this._steps.push({
      type: "screenshot",
      outputKey: key,
      selector: options?.selector,
      fullPage: options?.fullPage,
    });
    return this;
  }

  // ---- JavaScript Evaluation ----

  evaluate(script: string, returnAs?: string): this {
    this._steps.push({ type: "evaluate", script, returnAs });
    return this;
  }

  // ---- Waiting ----

  wait(options: { ms?: number; selector?: string; condition?: string }): this {
    this._steps.push({ type: "wait", ...options });
    return this;
  }

  waitMs(ms: number): this {
    this._steps.push({ type: "wait", ms });
    return this;
  }

  waitFor(selector: string): this {
    this._steps.push({ type: "wait", selector });
    return this;
  }

  // ---- Assertions ----

  assert(condition: string, message?: string): this {
    this._steps.push({ type: "assert", condition, message });
    return this;
  }

  // ---- Data Extraction ----

  extract(selector: string, returnAs: string, attribute?: string): this {
    this._steps.push({ type: "extract", selector, attribute, returnAs });
    return this;
  }

  // ---- Collection ----

  collectConsole(returnAs: string): this {
    this._steps.push({ type: "console-collect", returnAs });
    return this;
  }

  collectNetwork(returnAs: string, urlPattern?: string): this {
    this._steps.push({ type: "network-collect", returnAs, urlPattern });
    return this;
  }

  // ---- Lighthouse ----

  lighthouse(
    returnAs: string,
    categories?: Array<"performance" | "accessibility" | "best-practices" | "seo" | "pwa">,
  ): this {
    this._steps.push({ type: "lighthouse", returnAs, categories });
    return this;
  }

  // ---- Device Emulation ----

  emulate(device: string): this {
    this._steps.push({ type: "emulate", device });
    return this;
  }

  emulateViewport(width: number, height: number): this {
    this._steps.push({ type: "emulate", viewport: { width, height } });
    return this;
  }

  // ---- Task Configuration ----

  screenshotPolicy(policy: ScreenshotPolicy): this {
    this._screenshotPolicy = policy;
    return this;
  }

  withTimeout(ms: number): this {
    this._timeout = ms;
    return this;
  }

  withCallback(url: string): this {
    this._callbackUrl = url;
    return this;
  }

  withMetadata(metadata: Record<string, unknown>): this {
    this._metadata = metadata;
    return this;
  }

  // ---- Build ----

  /** Build the final BrowserTask object ready for submission. */
  build(): BrowserTask {
    if (this._steps.length === 0) {
      throw new Error("BrowserTask must have at least one step");
    }

    return {
      id: nanoid(),
      name: this._name,
      description: this._description,
      instanceId: this._instanceId,
      steps: [...this._steps],
      screenshotPolicy: this._screenshotPolicy,
      timeout: this._timeout,
      callbackUrl: this._callbackUrl,
      metadata: this._metadata,
    };
  }
}
