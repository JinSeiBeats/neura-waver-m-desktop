// Factory
export { createTrackingClient } from "./tracking-client";

// Components
export { TrackingProvider } from "./components/TrackingProvider";
export type { TrackingProviderProps } from "./components/TrackingProvider";

export { UmamiScript } from "./components/UmamiScript";
export type { UmamiScriptProps } from "./components/UmamiScript";

// Types
export type {
  QueuedEvent,
  ConsentChecker,
  TrackingClient,
  TrackingClientConfig,
} from "./types";
