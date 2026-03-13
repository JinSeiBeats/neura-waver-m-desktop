"use client";

import React from "react";
import { SessionProvider } from "next-auth/react";
import { SessionGuard } from "./SessionGuard";

export interface AuthProvidersProps {
  children: React.ReactNode;
  /**
   * How often (in seconds) to refetch the session. Default: 30.
   */
  refetchInterval?: number;
  /**
   * Refetch session when the window regains focus. Default: true.
   */
  refetchOnWindowFocus?: boolean;
  /**
   * Path to redirect to when session is invalidated. Default: "/login".
   */
  loginPath?: string;
  /**
   * Disable the SessionGuard entirely (e.g. on public-only apps). Default: false.
   */
  disableSessionGuard?: boolean;
}

/**
 * AuthProviders - Wraps children with NextAuth SessionProvider and SessionGuard.
 *
 * Drop-in replacement for the duplicated `Providers` component found in
 * every finder/ETD repo. Consumers still compose their own theme or other
 * providers around this one.
 *
 * Usage:
 * ```tsx
 * <AuthProviders>
 *   <ThemeProvider>{children}</ThemeProvider>
 * </AuthProviders>
 * ```
 */
export function AuthProviders({
  children,
  refetchInterval = 30,
  refetchOnWindowFocus = true,
  loginPath = "/login",
  disableSessionGuard = false,
}: AuthProvidersProps) {
  return (
    <SessionProvider
      refetchInterval={refetchInterval}
      refetchOnWindowFocus={refetchOnWindowFocus}
    >
      {!disableSessionGuard && <SessionGuard loginPath={loginPath} />}
      {children}
    </SessionProvider>
  );
}
