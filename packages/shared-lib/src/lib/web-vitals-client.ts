/**
 * Client-side Core Web Vitals reporter.
 *
 * Uses PerformanceObserver to capture LCP, FID, CLS, INP, TTFB, and FCP.
 * Reports are batched and sent to /api/track/web-vitals on page unload
 * or after all metrics are collected.
 *
 * This module is designed to be imported only on the client side.
 */

interface WebVitalsPayload {
  sessionId?: string;
  pageUrl: string;
  pagePath: string;
  lcp?: number;
  fid?: number;
  cls?: number;
  inp?: number;
  ttfb?: number;
  fcp?: number;
  deviceType?: string;
  connectionType?: string;
}

let metrics: Partial<WebVitalsPayload> = {};
let reported = false;

function getDeviceType(): string {
  if (typeof window === "undefined") return "unknown";
  const ua = navigator.userAgent;
  if (/Mobi|Android/i.test(ua)) return "mobile";
  if (/Tablet|iPad/i.test(ua)) return "tablet";
  return "desktop";
}

function getConnectionType(): string | undefined {
  if (typeof navigator === "undefined") return undefined;
  const nav = navigator as Navigator & {
    connection?: { effectiveType?: string };
  };
  return nav.connection?.effectiveType;
}

function sendReport(): void {
  if (reported) return;
  if (!metrics.pageUrl) return;

  // Only send if we have at least one metric
  const hasMetric =
    metrics.lcp !== undefined ||
    metrics.fid !== undefined ||
    metrics.cls !== undefined ||
    metrics.inp !== undefined ||
    metrics.ttfb !== undefined ||
    metrics.fcp !== undefined;

  if (!hasMetric) return;

  reported = true;

  const payload = { ...metrics };

  // Use sendBeacon for reliable delivery on page unload
  if (typeof navigator !== "undefined" && navigator.sendBeacon) {
    navigator.sendBeacon(
      "/api/track/web-vitals",
      JSON.stringify(payload)
    );
  } else {
    // Fallback to fetch with keepalive
    fetch("/api/track/web-vitals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      keepalive: true,
    }).catch(() => {
      // Silent fail -- telemetry should never break the app
    });
  }
}

function observeMetric(
  type: string,
  callback: (entry: PerformanceEntry) => void
): PerformanceObserver | null {
  try {
    if (typeof PerformanceObserver === "undefined") return null;

    // Check if the entry type is supported
    const supported = PerformanceObserver.supportedEntryTypes;
    if (supported && !supported.includes(type)) return null;

    const observer = new PerformanceObserver((list) => {
      const entries = list.getEntries();
      if (entries.length > 0) {
        callback(entries[entries.length - 1]);
      }
    });

    observer.observe({ type, buffered: true });
    return observer;
  } catch {
    return null;
  }
}

/**
 * Initialize Core Web Vitals reporting.
 * Call this once on the client side (e.g., in a layout effect).
 */
export function initWebVitalsReporting(sessionId?: string): void {
  if (typeof window === "undefined") return;

  reported = false;
  metrics = {
    sessionId,
    pageUrl: window.location.href,
    pagePath: window.location.pathname,
    deviceType: getDeviceType(),
    connectionType: getConnectionType(),
  };

  // LCP -- Largest Contentful Paint
  observeMetric("largest-contentful-paint", (entry) => {
    metrics.lcp = Math.round(entry.startTime);
  });

  // FID -- First Input Delay
  observeMetric("first-input", (entry) => {
    const fidEntry = entry as PerformanceEventTiming;
    metrics.fid = Math.round(fidEntry.processingStart - fidEntry.startTime);
  });

  // CLS -- Cumulative Layout Shift
  let clsValue = 0;
  try {
    if (typeof PerformanceObserver !== "undefined") {
      const clsObserver = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          const layoutShift = entry as PerformanceEntry & {
            hadRecentInput?: boolean;
            value?: number;
          };
          if (!layoutShift.hadRecentInput && layoutShift.value) {
            clsValue += layoutShift.value;
            metrics.cls = Math.round(clsValue * 1000) / 1000;
          }
        }
      });
      clsObserver.observe({ type: "layout-shift", buffered: true });
    }
  } catch {
    // Silently ignore if not supported
  }

  // INP -- Interaction to Next Paint
  observeMetric("event", (entry) => {
    const eventEntry = entry as PerformanceEventTiming;
    const duration = eventEntry.duration;
    if (metrics.inp === undefined || duration > metrics.inp) {
      metrics.inp = Math.round(duration);
    }
  });

  // TTFB -- Time to First Byte
  try {
    const navEntries = performance.getEntriesByType("navigation");
    if (navEntries.length > 0) {
      const nav = navEntries[0] as PerformanceNavigationTiming;
      metrics.ttfb = Math.round(nav.responseStart - nav.requestStart);
    }
  } catch {
    // Silently ignore
  }

  // FCP -- First Contentful Paint
  observeMetric("paint", (entry) => {
    if (entry.name === "first-contentful-paint") {
      metrics.fcp = Math.round(entry.startTime);
    }
  });

  // Send report on page visibility change (user navigating away)
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      sendReport();
    }
  });

  // Fallback: send after 30 seconds if still on the page
  setTimeout(() => {
    sendReport();
  }, 30_000);
}
