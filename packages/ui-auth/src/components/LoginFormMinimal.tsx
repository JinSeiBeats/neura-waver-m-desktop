"use client";

import React from "react";
import { useSilentSSO } from "../hooks/useSilentSSO";
import { useSignIn } from "../hooks/useSignIn";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface LoginFormMinimalProps {
  /**
   * Translation function. Receives a key and optional params.
   * Expected keys: noPasswordNeeded, title, subtitle, signInWithEmail,
   * back, byContinuing, terms, and, privacyPolicy, toAgree.
   */
  t: (key: string, params?: Record<string, string | number>) => string;
  /**
   * Link component from the consuming app's i18n routing.
   * Falls back to a plain `<a>` tag.
   */
  LinkComponent?: React.ComponentType<{
    href: string;
    className?: string;
    children: React.ReactNode;
    "aria-label"?: string;
  }>;
  /**
   * Feature items to display above the sign-in button.
   */
  features?: Array<{ icon: React.ReactNode; label: string }>;
  /**
   * Loading spinner shown while sign-in is in progress.
   */
  loadingSpinner?: React.ReactNode;
  /**
   * Close/back icon for the top-right close button.
   */
  closeIcon?: React.ReactNode;
  /**
   * Badge icon shown next to "no password needed".
   */
  badgeIcon?: React.ReactNode;
  /**
   * NextAuth provider ID. Default: "logto".
   */
  providerId?: string;
  /**
   * URL after sign-in. Default: "/".
   */
  callbackUrl?: string;
  /**
   * Disable silent SSO. Default: false.
   */
  disableSilentSSO?: boolean;
  /**
   * Path for terms link. Default: "/terms".
   */
  termsPath?: string;
  /**
   * Path for privacy link. Default: "/privacy".
   */
  privacyPath?: string;
  /**
   * Sign-in button className override for custom branding.
   */
  buttonClassName?: string;
  /**
   * Additional className for the outermost container.
   */
  className?: string;
}

/**
 * LoginFormMinimal - Simple centered login card without split-screen branding.
 *
 * Modeled after the ETD login form. For the full split-screen layout
 * with branding panel, use LoginForm instead.
 */
export function LoginFormMinimal({
  t,
  LinkComponent,
  features,
  loadingSpinner,
  closeIcon,
  badgeIcon,
  providerId = "logto",
  callbackUrl = "/",
  disableSilentSSO = false,
  termsPath = "/terms",
  privacyPath = "/privacy",
  buttonClassName,
  className,
}: LoginFormMinimalProps) {
  useSilentSSO({ providerId, callbackUrl, disabled: disableSilentSSO });
  const { handleSignIn, isLoading } = useSignIn({ providerId, callbackUrl });

  const Link = LinkComponent ?? (({ href, className: cn, children, ...rest }: any) => (
    <a href={href} className={cn} {...rest}>{children}</a>
  ));

  return (
    <div className={`min-h-screen flex items-center justify-center px-4 py-12 bg-gray-50 ${className ?? ""}`}>
      <div className="w-full max-w-md relative bg-white p-8 rounded-2xl shadow-lg border border-gray-200">
        {/* Close button */}
        {closeIcon && (
          <Link
            href="/"
            className="absolute top-4 right-4 w-9 h-9 flex items-center justify-center rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
            aria-label={t("back")}
          >
            {closeIcon}
          </Link>
        )}

        <div className="space-y-8">
          {/* Header */}
          <div className="text-center">
            {badgeIcon && (
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-accent-50 border border-accent-200/50 mb-5">
                {badgeIcon}
                <span className="text-sm font-medium text-accent-600">{t("noPasswordNeeded")}</span>
              </div>
            )}
            <h2 className="text-3xl font-bold text-gray-900 mb-3">{t("title")}</h2>
            <p className="text-gray-500">{t("subtitle")}</p>
          </div>

          {/* Features */}
          {features && features.length > 0 && (
            <div className="space-y-3">
              {features.map((feature, i) => (
                <div key={i} className="flex items-center gap-3 text-gray-600 text-sm">
                  {feature.icon}
                  <span>{feature.label}</span>
                </div>
              ))}
            </div>
          )}

          {/* Sign in button */}
          <button
            onClick={handleSignIn}
            disabled={isLoading}
            className={buttonClassName ?? "w-full h-14 rounded-xl bg-accent-500 hover:bg-accent-600 text-white font-semibold shadow-lg shadow-accent-500/20 hover:shadow-xl hover:shadow-accent-500/30 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center gap-2"}
          >
            {isLoading ? (
              loadingSpinner ?? <span className="animate-spin">...</span>
            ) : (
              t("signInWithEmail")
            )}
          </button>

          <p className="text-center text-xs text-gray-400">
            {t("byContinuing")}{" "}
            <Link href={termsPath} className="text-gray-500 hover:text-accent-500 transition-colors">
              {t("terms")}
            </Link>{" "}
            {t("and")}{" "}
            <Link href={privacyPath} className="text-gray-500 hover:text-accent-500 transition-colors">
              {t("privacyPolicy")}
            </Link>
            {t("toAgree") ? ` ${t("toAgree")}` : ""}
          </p>
        </div>
      </div>
    </div>
  );
}
