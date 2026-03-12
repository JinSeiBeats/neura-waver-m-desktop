import type { NextAuthConfig } from "next-auth";

/**
 * Configuration for creating a Master Weaver auth instance.
 * Each app provides its own values for the parameterized fields.
 */
export interface MWAuthConfig {
  /** Database instance (Drizzle) */
  db: any;

  /** Database tables for the DrizzleAdapter */
  tables: {
    users: any;
    accounts: any;
    sessions: any;
    verificationTokens: any;
    logoutEvents: any;
  };

  /** Login hint for Logto (e.g. "finderfinder", "filamentfinder") */
  loginHint?: string;

  /** Session max age in seconds (default: NextAuth default) */
  sessionMaxAge?: number;

  /** Whether to include logtoSub in the session user object (default: true) */
  includeLogtoSub?: boolean;

  /** Sign-in page path (default: "/login") */
  signInPage?: string;

  /** Error page path (default: "/login") */
  errorPage?: string;

  /**
   * Function to check if user has a specific permission.
   * App-specific -- each app provides its own implementation.
   */
  hasPermission?: (
    userId: string,
    role: string,
    permission: string
  ) => Promise<boolean>;

  /**
   * Function to log security events.
   * App-specific -- each app provides its own implementation.
   */
  logSecurityEvent?: (event: SecurityEventInput) => Promise<void>;

  /**
   * Logout event cache functions for back-channel logout.
   * App-specific -- each app provides its own implementation.
   */
  logoutCache?: {
    get: (sub: string) => number | null | undefined;
    set: (sub: string, time: number | null) => void;
  };
}

export interface SecurityEventInput {
  eventType: string;
  severity: string;
  userId?: string | null;
  ipHash?: string | null;
  userAgent?: string | null;
  details?: Record<string, unknown>;
  pageUrl?: string;
}
