"use client";

import Link from "next/link";
import { ExternalLink, Settings, Users } from "lucide-react";

interface Partnership {
  id: number;
  name: string;
  company: string | null;
  commissionRate: string | null;
}

interface PartnershipCentralizedNoticeProps {
  siteKey: "filament" | "resin" | "machine";
  locale: string;
}

export function PartnershipCentralizedNotice({ siteKey, locale }: PartnershipCentralizedNoticeProps) {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Affiliate Partnerships
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Manage affiliate partnerships across all finder sites
          </p>
        </div>
      </div>

      {/* Centralized Notice */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-6">
        <div className="flex items-start gap-4">
          <div className="bg-blue-500 p-3 rounded-lg">
            <Users className="w-6 h-6 text-white" />
          </div>
          <div className="flex-1">
            <h2 className="text-lg font-semibold text-blue-900 dark:text-blue-300 mb-2">
              Partnerships Managed Centrally
            </h2>
            <p className="text-blue-800 dark:text-blue-400 mb-4">
              Affiliate partnerships are now managed from finderfinder.org. You can view and manage
              all partnerships, track commissions, and configure affiliate links from one central location.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href={`https://finderfinder.org/${locale}/admin/partnerships`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Settings className="w-4 h-4" />
                Manage Partnerships
                <ExternalLink className="w-4 h-4" />
              </Link>
              <Link
                href={`https://finderfinder.org/${locale}/admin/networks`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 bg-white dark:bg-primary-800 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-700 rounded-lg hover:bg-blue-50 dark:hover:bg-primary-700 transition-colors"
              >
                Configure Networks
                <ExternalLink className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Active Partnerships Preview */}
      <div className="bg-white dark:bg-primary-800 rounded-xl shadow-sm border border-gray-100 dark:border-primary-700 p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Active Partnerships for {siteKey.charAt(0).toUpperCase() + siteKey.slice(1)} Finder
        </h3>
        <PartnershipsList siteKey={siteKey} locale={locale} />
      </div>
    </div>
  );
}

async function PartnershipsList({ siteKey, locale }: { siteKey: string; locale: string }) {
  const partnerships = await fetchPartnerships(siteKey) as Partnership[];

  if (!partnerships || partnerships.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500 dark:text-gray-400">
        <p>No partnerships configured yet.</p>
        <p className="text-sm mt-1">
          Visit finderfinder.org to add your first affiliate partnership.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {partnerships.map((partner) => (
        <div
          key={partner.id}
          className="flex items-center justify-between p-4 bg-gray-50 dark:bg-primary-900 rounded-lg"
        >
          <div>
            <p className="font-medium text-gray-900 dark:text-white">{partner.name}</p>
            {partner.company && (
              <p className="text-sm text-gray-600 dark:text-gray-400">{partner.company}</p>
            )}
          </div>
          {partner.commissionRate && (
            <span className="text-sm text-green-600 dark:text-green-400 font-medium">
              {partner.commissionRate}
            </span>
          )}
        </div>
      ))}
      <Link
        href={`https://finderfinder.org/${locale}/admin/partnerships`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 text-sm text-blue-600 dark:text-blue-400 hover:underline mt-4"
      >
        View all partnerships on finderfinder.org
        <ExternalLink className="w-3 h-3" />
      </Link>
    </div>
  );
}

async function fetchPartnerships(siteKey: string) {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_FINDER_FINDER_API_URL || "https://finderfinder.org";
    const response = await fetch(`${apiUrl}/api/partnerships/public?site=${siteKey}`, {
      cache: "no-store",
      headers: {
        "Authorization": `Bearer ${process.env.PARTNERSHIP_API_SECRET || ""}`,
      },
    });

    if (!response.ok) {
      return [];
    }

    const data = await response.json();
    return data.partnerships || [];
  } catch {
    return [];
  }
}
