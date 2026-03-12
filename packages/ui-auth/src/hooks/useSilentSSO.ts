"use client";

import { useEffect, useRef } from "react";
import { useSession, signIn } from "next-auth/react";
import { useSearchParams } from "next/navigation";

export interface UseSilentSSOOptions {
  /**
   * The NextAuth provider ID to use for silent SSO. Default: "logto".
   */
  providerId?: string;
  /**
   * URL to redirect to after successful silent SSO. Default: "/".
   */
  callbackUrl?: string;
  /**
   * Disable silent SSO entirely (useful during development). Default: false.
   */
  disabled?: boolean;
}

/**
 * useSilentSSO - Attempts transparent SSO when the user arrives at the login page.
 *
 * If the user has an active Logto session (e.g. logged in on another app in the
 * ecosystem), this hook triggers `signIn()` with `prompt: "none"` to skip the
 * login page entirely. If the IdP returns an error (no active session), the
 * login form is shown normally.
 *
 * This hook is safe to call unconditionally -- it only fires once per mount
 * and only when the user is unauthenticated without a prior SSO error.
 */
export function useSilentSSO(options: UseSilentSSOOptions = {}) {
  const {
    providerId = "logto",
    callbackUrl = "/",
    disabled = false,
  } = options;

  const { status } = useSession();
  const searchParams = useSearchParams();
  const silentTriedRef = useRef(false);

  useEffect(() => {
    if (disabled) return;
    if (silentTriedRef.current) return;
    if (status !== "unauthenticated") return;
    // If we arrived here with an error param, a previous silent SSO already failed
    if (searchParams.get("error")) return;

    silentTriedRef.current = true;
    signIn(providerId, { callbackUrl }, { prompt: "none" });
  }, [status, searchParams, providerId, callbackUrl, disabled]);

  return { status };
}
