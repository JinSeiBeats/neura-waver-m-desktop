"use client";

import { useState, useCallback } from "react";
import { signIn } from "next-auth/react";

export interface UseSignInOptions {
  /**
   * The NextAuth provider ID. Default: "logto".
   */
  providerId?: string;
  /**
   * URL to redirect to after sign-in. Default: "/".
   */
  callbackUrl?: string;
}

/**
 * useSignIn - Simple wrapper around next-auth's signIn with loading state.
 *
 * Returns `{ handleSignIn, isLoading }` for use in login buttons.
 */
export function useSignIn(options: UseSignInOptions = {}) {
  const { providerId = "logto", callbackUrl = "/" } = options;
  const [isLoading, setIsLoading] = useState(false);

  const handleSignIn = useCallback(() => {
    setIsLoading(true);
    signIn(providerId, { callbackUrl });
  }, [providerId, callbackUrl]);

  return { handleSignIn, isLoading };
}
