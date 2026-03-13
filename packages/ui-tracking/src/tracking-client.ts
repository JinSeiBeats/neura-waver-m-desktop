/**
 * Consent-aware client-side tracking library.
 *
 * Factory function -- each consuming app calls `createTrackingClient()`
 * with its own consent checker so there is no coupling to a specific
 * Zustand store singleton.
 *
 * Features:
 * - Checks consent before every tracking operation
 * - Per-tab sessionId in sessionStorage
 * - Anonymous ID cookie (only set when analytics consent granted)
 * - UTM parameter capture from URL on init
 * - Batched event queue flushed periodically and on page hide
 * - Automatic scroll-depth milestone tracking (25/50/75/100 %)
 */

import type {
  QueuedEvent,
  TrackingClient,
  TrackingClientConfig,
} from "./types";

// ==================== HELPERS ====================

const SESSION_KEY = "tracking_session_id";
const ANONYMOUS_COOKIE = "tracking_anon_id";

function generateId(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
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

interface UtmData {
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmTerm?: string;
  utmContent?: string;
}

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

// ==================== FACTORY ====================

/**
 * Create an isolated tracking client instance.
 *
 * @example
 * ```ts
 * import { createTrackingClient } from "@mw/ui-tracking/tracking-client";
 * import { useConsentStore } from "@/stores/consentStore";
 *
 * export const tracker = createTrackingClient({
 *   hasAnalyticsConsent: () => {
 *     const s = useConsentStore.getState();
 *     return s.hasConsented && s.preferences.analytics;
 *   },
 * });
 * ```
 */
export function createTrackingClient(config: TrackingClientConfig): TrackingClient {
  const {
    hasAnalyticsConsent,
    eventsEndpoint = "/api/track/events",
    sessionEndpoint = "/api/track/session",
    flushIntervalMs = 5_000,
    maxBatchSize = 20,
  } = config;

  let initialized = false;
  let sessionId: string | null = null;
  let flushTimer: ReturnType<typeof setInterval> | null = null;
  let scrollListenerAttached = false;
  let visibilityListenerAttached = false;

  const eventQueue: QueuedEvent[] = [];
  const scrollMilestones = new Set<number>();
  let capturedUtm: UtmData = {};

  // ---------- Session / Anon ID ----------

  function getOrCreateSessionId(): string {
    if (sessionId) return sessionId;
    try {
      const stored = sessionStorage.getItem(SESSION_KEY);
      if (stored) {
        sessionId = stored;
        return sessionId;
      }
    } catch {
      // sessionStorage unavailable
    }
    sessionId = generateId();
    try {
      sessionStorage.setItem(SESSION_KEY, sessionId);
    } catch {
      // Ignore
    }
    return sessionId;
  }

  function getOrCreateAnonymousId(): string | undefined {
    if (!hasAnalyticsConsent()) return undefined;
    const existing = getCookie(ANONYMOUS_COOKIE);
    if (existing) return existing;
    const newId = generateId();
    setCookie(ANONYMOUS_COOKIE, newId, 365);
    return newId;
  }

  // ---------- Scroll tracking ----------

  function getScrollDepthPercent(): number {
    if (typeof window === "undefined" || typeof document === "undefined") return 0;
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const scrollHeight =
      document.documentElement.scrollHeight - document.documentElement.clientHeight;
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

  // ---------- Visibility ----------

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

  // ---------- Event queue ----------

  function queueEvent(event: Omit<QueuedEvent, "timestamp">) {
    if (!hasAnalyticsConsent()) return;
    eventQueue.push({
      ...capturedUtm,
      ...event,
      timestamp: Date.now(),
    });
    if (eventQueue.length >= maxBatchSize) {
      flushEvents();
    }
  }

  // ---------- Flush / send ----------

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
      return navigator.sendBeacon(eventsEndpoint, blob);
    } catch {
      return false;
    }
  }

  async function sendViaFetch(payload: unknown): Promise<void> {
    try {
      await fetch(eventsEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        keepalive: true,
      });
    } catch {
      // Silently fail -- tracking should never break the app
    }
  }

  function flushEvents(): void {
    if (eventQueue.length === 0) return;
    const events = eventQueue.splice(0, eventQueue.length);
    const payload = buildPayload(events);
    const isHidden = typeof document !== "undefined" && document.visibilityState === "hidden";
    if (isHidden) {
      const sent = sendViaBeacon(payload);
      if (!sent) sendViaFetch(payload);
    } else {
      sendViaFetch(payload);
    }
  }

  // ---------- Session init ----------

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
      await fetch(sessionEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        keepalive: true,
      });
    } catch {
      // Silently fail
    }
  }

  // ---------- Public API ----------

  function initTracking(): void {
    if (initialized) return;
    if (typeof window === "undefined") return;
    if (!hasAnalyticsConsent()) return;

    initialized = true;
    getOrCreateSessionId();
    capturedUtm = captureUtmParams();
    attachScrollListener();
    attachVisibilityListener();
    flushTimer = setInterval(flushEvents, flushIntervalMs);
    sendSessionInit();
  }

  function destroyTracking(): void {
    flushEvents();
    detachScrollListener();
    detachVisibilityListener();
    if (flushTimer) {
      clearInterval(flushTimer);
      flushTimer = null;
    }
    initialized = false;
  }

  function trackPageview(url?: string): void {
    if (!hasAnalyticsConsent()) return;
    scrollMilestones.clear();
    queueEvent({
      eventType: "pageview",
      pageUrl: url || (typeof window !== "undefined" ? window.location.href : undefined),
      pagePath: typeof window !== "undefined" ? window.location.pathname : undefined,
      referrer: typeof document !== "undefined" ? document.referrer : undefined,
    });
  }

  function trackEvent(name: string, metadata?: Record<string, unknown>): void {
    if (!hasAnalyticsConsent()) return;
    queueEvent({
      eventType: "custom",
      eventName: name,
      metadata,
      pageUrl: typeof window !== "undefined" ? window.location.href : undefined,
      pagePath: typeof window !== "undefined" ? window.location.pathname : undefined,
    });
  }

  function trackClick(element: string, metadata?: Record<string, unknown>): void {
    if (!hasAnalyticsConsent()) return;
    queueEvent({
      eventType: "click",
      eventName: element,
      metadata,
      pageUrl: typeof window !== "undefined" ? window.location.href : undefined,
      pagePath: typeof window !== "undefined" ? window.location.pathname : undefined,
    });
  }

  function trackFormSubmit(formId: string, metadata?: Record<string, unknown>): void {
    if (!hasAnalyticsConsent()) return;
    queueEvent({
      eventType: "form_submit",
      eventName: formId,
      metadata,
      pageUrl: typeof window !== "undefined" ? window.location.href : undefined,
      pagePath: typeof window !== "undefined" ? window.location.pathname : undefined,
    });
  }

  function trackSearch(query: string, resultsCount?: number): void {
    if (!hasAnalyticsConsent()) return;
    queueEvent({
      eventType: "search",
      eventName: "search",
      metadata: { query, resultsCount },
      pageUrl: typeof window !== "undefined" ? window.location.href : undefined,
      pagePath: typeof window !== "undefined" ? window.location.pathname : undefined,
    });
  }

  function getAnonymousId(): string | undefined {
    return getCookie(ANONYMOUS_COOKIE) || undefined;
  }

  function getSessionId(): string | null {
    return sessionId;
  }

  return {
    initTracking,
    destroyTracking,
    trackPageview,
    trackEvent,
    trackClick,
    trackFormSubmit,
    trackSearch,
    flushEvents,
    getAnonymousId,
    getSessionId,
  };
}
