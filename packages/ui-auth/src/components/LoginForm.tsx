"use client";

import React from "react";
import { useSilentSSO } from "../hooks/useSilentSSO";
import { useSignIn } from "../hooks/useSignIn";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface LoginFeature {
  icon: React.ReactNode;
  label: string;
}

export interface LoginFormProps {
  /**
   * Application name displayed in the header and mobile logo.
   */
  appName: string;
  /**
   * Translation function. Receives a key and optional params.
   * Expected keys: brandTitle, brandHighlight, brandSubtitle, noPasswordNeeded,
   * title, subtitle, signInWithEmail, back, byContinuing, terms, and, privacyPolicy,
   * toAgree, trustedBy, joinMakers, featureSecure, featurePrices, featureCommunity.
   */
  t: (key: string, params?: Record<string, string | number>) => string;
  /**
   * Formatted member count string for social proof (e.g. "12,345").
   * When omitted, the social proof section is hidden.
   */
  memberCount?: string;
  /**
   * Logo component rendered in the branding panel and mobile header.
   */
  logo: React.ReactNode;
  /**
   * Link component from the consuming app's i18n routing (e.g. next-intl's Link).
   * Falls back to a plain `<a>` tag.
   */
  LinkComponent?: React.ComponentType<{
    href: string;
    className?: string;
    children: React.ReactNode;
    "aria-label"?: string;
  }>;
  /**
   * Override feature highlights shown in the branding panel.
   * When omitted, features are derived from t("featureSecure"), t("featurePrices"),
   * t("featureCommunity").
   */
  features?: LoginFeature[];
  /**
   * Override the sign-in button icon. Defaults to null (text only).
   */
  signInIcon?: React.ReactNode;
  /**
   * Loading spinner component shown while sign-in is in progress.
   */
  loadingSpinner?: React.ReactNode;
  /**
   * Close/back icon for the close button. Defaults to null (hidden).
   */
  closeIcon?: React.ReactNode;
  /**
   * Badge icon shown next to "no password needed". Defaults to null (hidden).
   */
  badgeIcon?: React.ReactNode;
  /**
   * NextAuth provider ID for SSO. Default: "logto".
   */
  providerId?: string;
  /**
   * URL to redirect to after sign-in. Default: "/".
   */
  callbackUrl?: string;
  /**
   * Disable the silent SSO attempt on mount. Default: false.
   */
  disableSilentSSO?: boolean;
  /**
   * Path for the terms of service link. Default: "/terms".
   */
  termsPath?: string;
  /**
   * Path for the privacy policy link. Default: "/privacy".
   */
  privacyPath?: string;
  /**
   * Social proof avatars. Array of { color, initial } for the avatar circles.
   * When omitted, defaults to 5 colored circles.
   */
  avatars?: Array<{ color: string; initial: string }>;
  /**
   * Additional className for the outermost container.
   */
  className?: string;
}

const DEFAULT_AVATARS = [
  { color: "#f97316", initial: "M" },
  { color: "#06b6d4", initial: "K" },
  { color: "#8b5cf6", initial: "J" },
  { color: "#10b981", initial: "A" },
  { color: "#ec4899", initial: "S" },
];

/**
 * LoginForm - Generic SSO login page with split-screen branding.
 *
 * Extracted from the finder ecosystem's identical LoginForm components.
 * All text is provided via the `t()` prop so the consuming app controls
 * translations. The Logo, Link component, and icons are injected as props
 * so there are no product-specific imports.
 *
 * For a minimal login page (no branding panel), see LoginFormMinimal.
 */
export function LoginForm({
  appName,
  t,
  memberCount,
  logo,
  LinkComponent,
  features,
  signInIcon,
  loadingSpinner,
  closeIcon,
  badgeIcon,
  providerId = "logto",
  callbackUrl = "/",
  disableSilentSSO = false,
  termsPath = "/terms",
  privacyPath = "/privacy",
  avatars = DEFAULT_AVATARS,
  className,
}: LoginFormProps) {
  useSilentSSO({ providerId, callbackUrl, disabled: disableSilentSSO });
  const { handleSignIn, isLoading } = useSignIn({ providerId, callbackUrl });

  // Use a plain anchor tag as fallback if no Link component provided
  const Link = LinkComponent ?? (({ href, className: cn, children, ...rest }: any) => (
    <a href={href} className={cn} {...rest}>{children}</a>
  ));

  return (
    <div className={`min-h-screen flex ${className ?? ""}`}>
      {/* Left side - Branding */}
      <div className="hidden md:flex md:w-2/5 lg:w-1/2 relative overflow-hidden bg-gradient-to-br from-primary-900 via-primary-800 to-primary-900">
        {/* Animated background elements */}
        <div className="absolute inset-0 bg-grid opacity-10" />
        <div className="absolute top-1/4 -left-20 w-96 h-96 bg-accent-500/30 rounded-full blur-[100px] animate-pulse" />
        <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-orange-500/20 rounded-full blur-[100px] animate-pulse" style={{ animationDelay: "1s" }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-accent-600/10 rounded-full blur-[120px]" />

        <div className="relative z-10 flex flex-col justify-between p-12 h-full">
          {/* Logo */}
          <Link href="/" className="inline-flex items-center gap-3 group w-fit">
            <div className="relative">
              <div className="absolute -inset-1.5 rounded-xl bg-gradient-to-r from-accent-400 to-orange-400 opacity-0 group-hover:opacity-60 blur-lg transition-all duration-500" />
              <div className="relative bg-gradient-to-br from-accent-500 via-accent-400 to-orange-500 p-2.5 rounded-xl transition-all duration-300 ease-out group-hover:scale-105 shadow-xl shadow-accent-500/25 ring-1 ring-white/20">
                {logo}
              </div>
            </div>
            <span className="text-2xl font-bold text-white tracking-tight">{appName}</span>
          </Link>

          {/* Main content */}
          <div className="flex-1 flex flex-col justify-center max-w-lg">
            <h1 className="text-5xl font-bold text-white mb-6 leading-tight">
              {t("brandTitle")}
              <span className="block mt-2 bg-gradient-to-r from-accent-400 via-cyan-300 to-orange-400 bg-clip-text text-transparent">
                {t("brandHighlight")}
              </span>
            </h1>

            <p className="text-lg text-primary-300 leading-relaxed mb-10">
              {t("brandSubtitle")}
            </p>

            {/* Feature highlights */}
            {features ? (
              <div className="space-y-4">
                {features.map((feature, i) => (
                  <div key={i} className="flex items-center gap-4 text-primary-200">
                    {feature.icon}
                    <span>{feature.label}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center gap-4 text-primary-200">
                  <span>{t("featureSecure")}</span>
                </div>
                <div className="flex items-center gap-4 text-primary-200">
                  <span>{t("featurePrices")}</span>
                </div>
                {memberCount && (
                  <div className="flex items-center gap-4 text-primary-200">
                    <span>{t("featureCommunity", { count: memberCount })}</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Bottom social proof */}
          {memberCount && (
            <div className="flex items-center gap-4 pt-8 border-t border-primary-700/50">
              <div className="flex -space-x-2">
                {avatars.map((avatar, i) => (
                  <div
                    key={i}
                    className="w-9 h-9 rounded-full ring-2 ring-primary-800 flex items-center justify-center text-white text-xs font-bold"
                    style={{
                      background: `linear-gradient(135deg, ${avatar.color}, ${avatar.color}dd)`,
                      zIndex: avatars.length - i,
                    }}
                  >
                    {avatar.initial}
                  </div>
                ))}
              </div>
              <div>
                <p className="text-white text-sm font-medium">{t("trustedBy")}</p>
                <p className="text-primary-400 text-xs">{t("joinMakers", { count: memberCount })}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Right side - Sign In */}
      <div className="flex-1 flex items-center justify-center px-4 sm:px-6 py-8 sm:py-12 bg-gray-100 dark:bg-primary-900 relative">
        <div className="absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:16px_16px] opacity-30 dark:opacity-0" />
        <div className="w-full max-w-md relative z-10 bg-white dark:bg-primary-800 p-5 sm:p-8 rounded-2xl shadow-lg shadow-gray-300/60 dark:shadow-black/20 border border-gray-200 dark:border-primary-700">
          {/* Close button */}
          {closeIcon && (
            <Link
              href="/"
              className="absolute top-4 right-4 w-9 h-9 flex items-center justify-center rounded-lg text-gray-400 dark:text-primary-400 hover:text-gray-700 dark:hover:text-primary-200 hover:bg-gray-100 dark:hover:bg-primary-700 transition-colors"
              aria-label={t("back")}
            >
              {closeIcon}
            </Link>
          )}

          {/* Mobile logo */}
          <div className="md:hidden mb-10 text-center">
            <Link href="/" className="inline-flex items-center gap-2.5 group">
              <div className="relative">
                <div className="absolute -inset-1 rounded-xl bg-gradient-to-r from-accent-500 to-orange-500 opacity-0 group-hover:opacity-50 blur transition-all duration-300" />
                <div className="relative bg-gradient-to-br from-accent-500 to-orange-500 p-2 rounded-xl shadow-lg shadow-accent-500/20">
                  {logo}
                </div>
              </div>
              <span className="text-xl font-bold text-gray-900 dark:text-white">{appName}</span>
            </Link>
          </div>

          <div className="space-y-8">
            <div className="text-center lg:text-left">
              {badgeIcon && (
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-accent-50 dark:bg-accent-900/30 border border-accent-200/50 dark:border-accent-700/50 mb-5">
                  {badgeIcon}
                  <span className="text-sm font-medium text-accent-600 dark:text-accent-400">{t("noPasswordNeeded")}</span>
                </div>
              )}
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-3">{t("title")}</h2>
              <p className="text-gray-500 dark:text-primary-400">{t("subtitle")}</p>
            </div>

            <button
              onClick={handleSignIn}
              disabled={isLoading}
              className="relative w-full h-14 rounded-xl bg-gradient-to-r from-accent-500 to-accent-600 hover:from-accent-400 hover:to-accent-500 text-white font-semibold shadow-lg shadow-accent-500/30 hover:shadow-xl hover:shadow-accent-500/40 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2 overflow-hidden group"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-700" />
              {isLoading ? (
                loadingSpinner ?? <span className="animate-spin">...</span>
              ) : (
                <>
                  {signInIcon}
                  {t("signInWithEmail")}
                </>
              )}
            </button>

            <p className="text-center text-xs text-gray-400 dark:text-primary-500">
              {t("byContinuing")}{" "}
              <Link href={termsPath} className="text-gray-500 dark:text-primary-400 hover:text-accent-500 transition-colors">
                {t("terms")}
              </Link>{" "}
              {t("and")}{" "}
              <Link href={privacyPath} className="text-gray-500 dark:text-primary-400 hover:text-accent-500 transition-colors">
                {t("privacyPolicy")}
              </Link>
              {t("toAgree") ? ` ${t("toAgree")}` : ""}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
