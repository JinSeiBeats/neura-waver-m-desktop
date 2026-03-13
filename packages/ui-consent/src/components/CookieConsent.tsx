"use client";

import { useState, useEffect, type ReactNode } from "react";
import { Shield, ChevronDown, ChevronUp } from "lucide-react";
import { useConsentStoreContext } from "../ConsentStoreProvider";

export interface CookieConsentProps {
  /**
   * Translation function for i18n labels.
   * Expected keys: title, description, necessary, necessaryDescription,
   * analytics, analyticsDescription, marketing, marketingDescription,
   * savePreferences, rejectAll, preferences, acceptAll, privacyLink.
   */
  t: (key: string) => string;
  /**
   * Link component to render the privacy policy link.
   * Receives `href` and `className` as props plus children.
   * Defaults to a plain `<a>` tag if not provided.
   */
  LinkComponent?: React.ComponentType<{
    href: string;
    className?: string;
    children?: ReactNode;
  }>;
  /**
   * Path for the privacy policy page.
   * @default "/privacy"
   */
  privacyHref?: string;
}

/**
 * Cookie consent banner displayed at the bottom of the viewport.
 * Shows accept/reject buttons and an expandable preferences panel
 * with toggles for analytics and marketing cookies.
 *
 * Requires a `<ConsentStoreProvider>` ancestor.
 */
export function CookieConsent({
  t,
  LinkComponent,
  privacyHref = "/privacy",
}: CookieConsentProps) {
  const useStore = useConsentStoreContext();
  const { hasConsented, acceptAll, rejectAll, savePreferences, recordConsent } =
    useStore();
  const [showPreferences, setShowPreferences] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [localAnalytics, setLocalAnalytics] = useState(false);
  const [localMarketing, setLocalMarketing] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Don't render on server or if already consented
  if (!mounted || hasConsented) return null;

  const handleAcceptAll = () => {
    acceptAll();
    recordConsent("accept_all", { necessary: true, analytics: true, marketing: true });
  };

  const handleRejectAll = () => {
    rejectAll();
    recordConsent("reject_all", { necessary: true, analytics: false, marketing: false });
  };

  const handleSavePreferences = () => {
    const prefs = { necessary: true, analytics: localAnalytics, marketing: localMarketing };
    savePreferences({
      analytics: localAnalytics,
      marketing: localMarketing,
    });
    recordConsent("custom", prefs);
  };

  const Link = LinkComponent ?? "a";

  return (
    <div className="fixed bottom-0 inset-x-0 z-50 p-4 animate-slide-up">
      <div className="mx-auto max-w-2xl rounded-2xl border border-primary-200 dark:border-primary-700 bg-white/95 dark:bg-primary-900/95 backdrop-blur-xl shadow-2xl">
        <div className="p-5">
          {/* Header */}
          <div className="flex items-start gap-3 mb-3">
            <div className="flex-shrink-0 mt-0.5">
              <Shield className="w-5 h-5 text-accent-500" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-display text-base font-semibold text-primary-900 dark:text-primary-50">
                {t("title")}
              </h3>
              <p className="mt-1 text-sm text-primary-600 dark:text-primary-400 leading-relaxed">
                {t("description")}
              </p>
            </div>
          </div>

          {/* Preference toggles (expandable) */}
          {showPreferences && (
            <div className="mt-4 mb-4 space-y-3 rounded-xl bg-primary-50 dark:bg-primary-800/50 p-4">
              {/* Necessary -- always on */}
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-primary-900 dark:text-primary-100">
                    {t("necessary")}
                  </p>
                  <p className="text-xs text-primary-500 dark:text-primary-400">
                    {t("necessaryDescription")}
                  </p>
                </div>
                <button
                  disabled
                  className="relative inline-flex h-6 w-11 items-center rounded-full bg-accent-500 cursor-not-allowed opacity-70"
                >
                  <span className="inline-block h-4 w-4 translate-x-6 rounded-full bg-white transition" />
                </button>
              </div>

              {/* Analytics */}
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-primary-900 dark:text-primary-100">
                    {t("analytics")}
                  </p>
                  <p className="text-xs text-primary-500 dark:text-primary-400">
                    {t("analyticsDescription")}
                  </p>
                </div>
                <button
                  onClick={() => setLocalAnalytics(!localAnalytics)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    localAnalytics
                      ? "bg-accent-500"
                      : "bg-primary-300 dark:bg-primary-600"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${
                      localAnalytics ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>

              {/* Marketing */}
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-primary-900 dark:text-primary-100">
                    {t("marketing")}
                  </p>
                  <p className="text-xs text-primary-500 dark:text-primary-400">
                    {t("marketingDescription")}
                  </p>
                </div>
                <button
                  onClick={() => setLocalMarketing(!localMarketing)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    localMarketing
                      ? "bg-accent-500"
                      : "bg-primary-300 dark:bg-primary-600"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${
                      localMarketing ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>

              <button
                onClick={handleSavePreferences}
                className="w-full mt-2 px-4 py-2 text-sm font-medium rounded-lg bg-accent-500 text-white hover:bg-accent-600 transition-colors"
              >
                {t("savePreferences")}
              </button>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center gap-3 mt-4">
            <button
              onClick={handleRejectAll}
              className="flex-1 px-4 py-2.5 text-sm font-medium rounded-xl border border-primary-300 dark:border-primary-600 text-primary-700 dark:text-primary-200 bg-white dark:bg-primary-800 hover:bg-primary-50 dark:hover:bg-primary-700 transition-colors"
            >
              {t("rejectAll")}
            </button>
            <button
              onClick={() => setShowPreferences(!showPreferences)}
              className="flex items-center gap-1 px-4 py-2.5 text-sm font-medium rounded-xl text-primary-600 dark:text-primary-300 hover:text-primary-900 dark:hover:text-primary-100 transition-colors"
            >
              {t("preferences")}
              {showPreferences ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>
            <button
              onClick={handleAcceptAll}
              className="flex-1 px-4 py-2.5 text-sm font-medium rounded-xl bg-accent-700 text-white hover:bg-accent-800 transition-colors"
            >
              {t("acceptAll")}
            </button>
          </div>

          {/* Privacy link */}
          <p className="mt-3 text-center text-xs text-primary-400 dark:text-primary-500">
            <Link
              href={privacyHref}
              className="underline hover:text-accent-500 transition-colors"
            >
              {t("privacyLink")}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
