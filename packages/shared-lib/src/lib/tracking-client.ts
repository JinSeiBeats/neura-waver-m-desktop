/**
 * Client-side lightweight tracking library.
 * Plain TypeScript module -- no React dependency.
 *
 * Key design:
 * - Checks consent before any tracking via useConsentStore.getState()
 * - Generates sessionId in sessionStorage (per-tab)
 * - Reads/writes anonymousId cookie (only if analytics consent granted)
 * - Captures UTM params from URL on init
 * - Batches events and sends via navigator.sendBeacon or fetch
 * - Auto-tracks scroll depth milestones (25%, 50%, 75%, 100%)
 */

import { useConsentStore } from "../stores/consentStore";

// ==================== CONSTANTS ====================

const SESSION_KEY = "tracking_session_id";
const ANONYMOUS_COOKIE = "tracking_anon_id";
const FLUSH_INTERVAL_MS = 5_000;
const MAX_BATCH_SIZE = 20;
const EVENTS_ENDPOINT = "/api/track/events";
const SESSION_ENDPOINT = "/api/track/session";

// ==================== STATE ====================

let initialized = false;
let sessionId: string | null = null;
let flushTimer: ReturnType<typeof setInterval> | null = null;
let scrollListenerAttached = false;
let visibilityListenerAttached = false;

const eventQueue: QueuedEvent[] = [];
const scrollMilestones = new Set<number>();

interface QueuedEvent {
  eventType: string;
  eventName?: string;
  pageUrl?: string;
  pagePath?: string;
  referrer?: string;
  metadata?: Record<string, unknown>;
  scrollDepth?: number;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmTerm?: string;
  utmContent?: string;
  timestamp: number;
}

// ==================== CONSENT CHECK ====================

function hasAnalyticsConsent(): boolean {
  try {
    const state = useConsentStore.getState();
    return state.hasConsented && state.preferences.analytics;
  } catch {
    return false;
  }
}

// ==================== SESSION / ANONYMOUS ID ====================

function generateId(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  // Fallback for older browsers
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function getOrCreateSessionId(): string {
  if (sessionId) return sessionId;

  try {
    const stored = sessionStorage.getItem(SESSION_KEY);
    if (stored) {
      sessionId = stored;
      return sessionId;
    }
  } catch {
    // sessionStorage unavailable (e.g., privacy mode)
  }

  sessionId = generateId();

  try {
    sessionStorage.setItem(SESSION_KEY, sessionId);
  } catch {
    // Ignore storage failures
  }

  return sessionId;
}

function getCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

function setCookie(name: string, value: string, days: number) {
  if (typeof document === "undefined") return;
  const expires = new Date(Date.now() + days * 864e5).toUTCString();
  document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/; SameSite=Lax`;
}

function getOrCreateAnonymousId(): string | undefined {
  if (!hasAnalyticsConsent()) return undefined;

  const existing = getCookie(ANONYMOUS_COOKIE);
  if (existing) return existing;

  const newId = generateId();
  setCookie(ANONYMOUS_COOKIE, newId, 365);
  return newId;
}

// ==================== UTM CAPTURE ====================

interface UtmData {
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmTerm?: string;
  utmContent?: string;
}

let capturedUtm: UtmData = {};

function captureUtmParams(): UtmData {
  if (typeof window === "undefined") return {};

  try {
    const params = new URLSearchParams(window.location.search);
    const utm: UtmData = {};

    const source = params.get("utm_source");
    const medium = params.get("utm_medium");
    const campaign = params.get("utm_campaign");
    const term = params.get("utm_term");
    const content = params.get("utm_content");

    if (source) utm.utmSource = source;
    if (medium) utm.utmMedium = medium;
    if (campaign) utm.utmCampaign = campaign;
    if (term) utm.utmTerm = term;
    if (content) utm.utmContent = content;

    return utm;
  } catch {
    return {};
  }
}

// ==================== SCROLL TRACKING ====================

function getScrollDepthPercent(): number {
  if (typeof window === "undefined" || typeof document === "undefined") return 0;
  const scrollTop = window.scrollY || document.documentElement.scrollTop;
  const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
  if (scrollHeight <= 0) return 100;
  return Math.min(100, Math.round((scrollTop / scrollHeight) * 100));
}

function onScroll() {
  if (!hasAnalyticsConsent()) return;

  const depth = getScrollDepthPercent();
  const milestones = [25, 50, 75, 100];

  for (const milestone of milestones) {
    if (depth >= milestone && !scrollMilestones.has(milestone)) {
      scrollMilestones.add(milestone);
      queueEvent({
        eventType: "scroll",
        eventName: `scroll_${milestone}`,
        scrollDepth: milestone,
        pageUrl: window.location.href,
        pagePath: window.location.pathname,
      });
    }
  }
}

function attachScrollListener() {
  if (scrollListenerAttached || typeof window === "undefined") return;
  window.addEventListener("scroll", onScroll, { passive: true });
  scrollListenerAttached = true;
}

function detachScrollListener() {
  if (!scrollListenerAttached || typeof window === "undefined") return;
  window.removeEventListener("scroll", onScroll);
  scrollListenerAttached = false;
}

// ==================== VISIBILITY / UNLOAD ====================

function onVisibilityChange() {
  if (document.visibilityState === "hidden") {
    flushEvents();
  }
}

function attachVisibilityListener() {
  if (visibilityListenerAttached || typeof document === "undefined") return;
  document.addEventListener("visibilitychange", onVisibilityChange);
  visibilityListenerAttached = true;
}

function detachVisibilityListener() {
  if (!visibilityListenerAttached || typeof document === "undefined") return;
  document.removeEventListener("visibilitychange", onVisibilityChange);
  visibilityListenerAttached = false;
}

// ==================== EVENT QUEUEING ====================

function queueEvent(event: Omit<QueuedEvent, "timestamp">) {
  if (!hasAnalyticsConsent()) return;

  eventQueue.push({
    ...capturedUtm,
    ...event,
    timestamp: Date.now(),
  });

  // Flush immediately if we hit max batch size
  if (eventQueue.length >= MAX_BATCH_SIZE) {
    flushEvents();
  }
}

// ==================== FLUSH / SEND ====================

function buildPayload(events: QueuedEvent[]) {
  return {
    sessionId: getOrCreateSessionId(),
    anonymousId: getOrCreateAnonymousId(),
    events,
  };
}

function sendViaBeacon(payload: unknown): boolean {
  if (typeof navigator === "undefined" || !navigator.sendBeacon) return false;
  try {
    const blob = new Blob([JSON.stringify(payload)], { type: "application/json" });
    return navigator.sendBeacon(EVENTS_ENDPOINT, blob);
  } catch {
    return false;
  }
}

async function sendViaFetch(payload: unknown): Promise<void> {
  try {
    await fetch(EVENTS_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      keepalive: true,
    });
  } catch {
    // Silently fail -- tracking should never break the app
  }
}

/**
 * Send all queued events immediately.
 * Uses sendBeacon when page is hidden (more reliable on unload),
 * falls back to fetch otherwise.
 */
export function flushEvents(): void {
  if (eventQueue.length === 0) return;

  // Drain the queue
  const events = eventQueue.splice(0, eventQueue.length);
  const payload = buildPayload(events);

  const isHidden = typeof document !== "undefined" && document.visibilityState === "hidden";
  if (isHidden) {
    // sendBeacon is more reliable during page unload
    const sent = sendViaBeacon(payload);
    if (!sent) {
      // Last-resort fallback
      sendViaFetch(payload);
    }
  } else {
    sendViaFetch(payload);
  }
}

// ==================== SESSION INIT ====================

async function sendSessionInit() {
  if (typeof window === "undefined") return;

  const sid = getOrCreateSessionId();
  const anonId = getOrCreateAnonymousId();

  const payload: Record<string, unknown> = {
    sessionId: sid,
    anonymousId: anonId,
    landingPage: window.location.pathname,
    referrer: document.referrer || undefined,
    ...capturedUtm,
  };

  try {
    await fetch(SESSION_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      keepalive: true,
    });
  } catch {
    // Silently fail
  }
}

// ==================== PUBLIC API ====================

/**
 * Initialize tracking: read/create sessionId, capture UTMs,
 * set up scroll listener and flush interval.
 */
export function initTracking(): void {
  if (initialized) return;
  if (typeof window === "undefined") return;
  if (!hasAnalyticsConsent()) return;

  initialized = true;

  // Create session ID
  getOrCreateSessionId();

  // Capture UTM params from current URL
  capturedUtm = captureUtmParams();

  // Set up scroll tracking
  attachScrollListener();

  // Set up visibility listener for unload flushing
  attachVisibilityListener();

  // Start periodic flush
  flushTimer = setInterval(flushEvents, FLUSH_INTERVAL_MS);

  // Send session init to server
  sendSessionInit();
}

/**
 * Track a page view.
 */
export function trackPageview(url?: string): void {
  if (!hasAnalyticsConsent()) return;

  // Reset scroll milestones on new page
  scrollMilestones.clear();

  queueEvent({
    eventType: "pageview",
    pageUrl: url || (typeof window !== "undefined" ? window.location.href : undefined),
    pagePath: typeof window !== "undefined" ? window.location.pathname : undefined,
    referrer: typeof document !== "undefined" ? document.referrer : undefined,
  });
}

/**
 * Track a custom event.
 */
export function trackEvent(name: string, metadata?: Record<string, unknown>): void {
  if (!hasAnalyticsConsent()) return;

  queueEvent({
    eventType: "custom",
    eventName: name,
    metadata,
    pageUrl: typeof window !== "undefined" ? window.location.href : undefined,
    pagePath: typeof window !== "undefined" ? window.location.pathname : undefined,
  });
}

/**
 * Track a click event.
 */
export function trackClick(element: string, metadata?: Record<string, unknown>): void {
  if (!hasAnalyticsConsent()) return;

  queueEvent({
    eventType: "click",
    eventName: element,
    metadata,
    pageUrl: typeof window !== "undefined" ? window.location.href : undefined,
    pagePath: typeof window !== "undefined" ? window.location.pathname : undefined,
  });
}

/**
 * Track a form submission.
 */
export function trackFormSubmit(formId: string, metadata?: Record<string, unknown>): void {
  if (!hasAnalyticsConsent()) return;

  queueEvent({
    eventType: "form_submit",
    eventName: formId,
    metadata,
    pageUrl: typeof window !== "undefined" ? window.location.href : undefined,
    pagePath: typeof window !== "undefined" ? window.location.pathname : undefined,
  });
}

/**
 * Track a search event.
 */
export function trackSearch(query: string, resultsCount?: number): void {
  if (!hasAnalyticsConsent()) return;

  queueEvent({
    eventType: "search",
    eventName: "search",
    metadata: { query, resultsCount },
    pageUrl: typeof window !== "undefined" ? window.location.href : undefined,
    pagePath: typeof window !== "undefined" ? window.location.pathname : undefined,
  });
}

/**
 * Get the current anonymous ID cookie value.
 */
export function getAnonymousId(): string | undefined {
  return getCookie(ANONYMOUS_COOKIE) || undefined;
}

/**
 * Get the current session ID.
 */
export function getSessionId(): string | null {
  return sessionId;
}

/**
 * Tear down tracking: flush events, remove listeners, clear timer.
 * Called when consent is revoked or component unmounts.
 */
export function destroyTracking(): void {
  flushEvents();
  detachScrollListener();
  detachVisibilityListener();

  if (flushTimer) {
    clearInterval(flushTimer);
    flushTimer = null;
  }

  initialized = false;
}
