"use client";

import { useState, useEffect } from "react";
import { Shield } from "lucide-react";
import { useConsentStoreContext } from "../ConsentStoreProvider";

export interface CookieSettingsProps {
  /**
   * Translation function for i18n labels.
   * Expected keys: settingsTitle, settingsDescription, necessary,
   * necessaryDescription, analytics, analyticsDescription, marketing,
   * marketingDescription, savePreferences, updated.
   */
  t: (key: string) => string;
}

/**
 * Standalone cookie settings panel for a dedicated privacy/settings page.
 * Lets users review and update their consent preferences at any time.
 *
 * Requires a `<ConsentStoreProvider>` ancestor.
 */
export function CookieSettings({ t }: CookieSettingsProps) {
  const useStore = useConsentStoreContext();
  const { preferences, savePreferences, hasConsented } = useStore();
  const [localAnalytics, setLocalAnalytics] = useState(preferences.analytics);
  const [localMarketing, setLocalMarketing] = useState(preferences.marketing);
  const [saved, setSaved] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setLocalAnalytics(preferences.analytics);
    setLocalMarketing(preferences.marketing);
  }, [preferences.analytics, preferences.marketing]);

  if (!mounted) return null;

  const handleSave = () => {
    savePreferences({
      analytics: localAnalytics,
      marketing: localMarketing,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const hasChanges =
    localAnalytics !== preferences.analytics ||
    localMarketing !== preferences.marketing;

  return (
    <div className="rounded-xl border border-primary-200 dark:border-primary-700 bg-white dark:bg-primary-900 p-6">
      <div className="flex items-center gap-3 mb-4">
        <Shield className="w-5 h-5 text-accent-500" />
        <h3 className="font-display text-lg font-semibold text-primary-900 dark:text-primary-50">
          {t("settingsTitle")}
        </h3>
      </div>
      <p className="text-sm text-primary-600 dark:text-primary-400 mb-6">
        {t("settingsDescription")}
      </p>

      <div className="space-y-4">
        {/* Necessary */}
        <div className="flex items-center justify-between p-3 rounded-lg bg-primary-50 dark:bg-primary-800/50">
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
        <div className="flex items-center justify-between p-3 rounded-lg bg-primary-50 dark:bg-primary-800/50">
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
        <div className="flex items-center justify-between p-3 rounded-lg bg-primary-50 dark:bg-primary-800/50">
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
      </div>

      <div className="mt-6 flex items-center gap-3">
        <button
          onClick={handleSave}
          disabled={!hasChanges && hasConsented}
          className="px-5 py-2.5 text-sm font-medium rounded-xl bg-accent-500 text-white hover:bg-accent-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {t("savePreferences")}
        </button>
        {saved && (
          <span className="text-sm text-green-600 dark:text-green-400 animate-fade-in">
            {t("updated")}
          </span>
        )}
      </div>
    </div>
  );
}
