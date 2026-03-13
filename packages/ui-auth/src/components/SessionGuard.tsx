"use client";

import { useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

/**
 * SessionGuard - Detects invalidated sessions and redirects to login.
 *
 * When a user logs out from one app, the backchannel logout stores
 * an event in the database. This component checks for that condition
 * and redirects to login if the session was invalidated elsewhere.
 *
 * @param loginPath - Path to redirect to when session is invalid (default: "/login")
 */
export function SessionGuard({ loginPath = "/login" }: { loginPath?: string }) {
  const sessionResult = useSession();
  const router = useRouter();

  useEffect(() => {
    // During SSG, useSession() may return undefined — skip gracefully
    if (!sessionResult) return;
    const { status, data: session } = sessionResult;
    // If we have a session but it's marked as invalid (has no user data),
    // redirect to login to trigger silent SSO or show login page
    if (status === "authenticated" && !session?.user) {
      router.push(loginPath);
    }
  }, [sessionResult, router, loginPath]);

  return null;
}

/**
 * Hook to check if session is still valid.
 * Returns true if session is valid, false if it was invalidated.
 */
export function useSessionValidity() {
  const sessionResult = useSession();

  // During SSG, useSession() may return undefined — treat as loading
  if (!sessionResult) {
    return { isValid: true, isInvalid: false, status: "loading" as const };
  }

  const { status, data: session } = sessionResult;

  // Session is considered invalid if authenticated but missing user data
  // (this happens when JWT callback returns null due to logout event)
  const isInvalid = status === "authenticated" && !session?.user;

  return {
    isValid: !isInvalid,
    isInvalid,
    status,
  };
}
