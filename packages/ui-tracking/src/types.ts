/**
 * Shape of a queued tracking event before it is sent to the server.
 */
export interface QueuedEvent {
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

/**
 * Consent-state getter used by the tracking client.
 *
 * The tracking client calls this before every operation to check
 * whether analytics consent has been granted. This decouples the
 * tracking library from any specific consent store implementation.
 */
export type ConsentChecker = () => boolean;

/**
 * Configuration for `createTrackingClient`.
 */
export interface TrackingClientConfig {
  /**
   * Function that returns `true` when the user has granted analytics consent.
   * Called synchronously before every tracking operation.
   */
  hasAnalyticsConsent: ConsentChecker;
  /**
   * API endpoint for batched event payloads.
   * @default "/api/track/events"
   */
  eventsEndpoint?: string;
  /**
   * API endpoint for session-init payloads.
   * @default "/api/track/session"
   */
  sessionEndpoint?: string;
  /**
   * Interval (ms) between automatic event flushes.
   * @default 5000
   */
  flushIntervalMs?: number;
  /**
   * Maximum number of events to queue before an automatic flush.
   * @default 20
   */
  maxBatchSize?: number;
}

/**
 * Public API returned by `createTrackingClient`.
 */
export interface TrackingClient {
  initTracking: () => void;
  destroyTracking: () => void;
  trackPageview: (url?: string) => void;
  trackEvent: (name: string, metadata?: Record<string, unknown>) => void;
  trackClick: (element: string, metadata?: Record<string, unknown>) => void;
  trackFormSubmit: (formId: string, metadata?: Record<string, unknown>) => void;
  trackSearch: (query: string, resultsCount?: number) => void;
  flushEvents: () => void;
  getAnonymousId: () => string | undefined;
  getSessionId: () => string | null;
}
