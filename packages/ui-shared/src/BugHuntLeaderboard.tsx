"use client";

import { useTranslations } from "next-intl";
import { Trophy, Medal, Bug, Crown, AlertTriangle, Zap } from "lucide-react";
import { SafeImage } from "./SafeImage";
import { cn } from "@mw/shared-lib/utils";

export interface LeaderboardEntry {
  userId: string;
  username: string | null;
  displayName: string | null;
  avatarUrl: string | null;
  totalScore: number;
  bugsFound: number;
  criticalBugs?: number;
  rank: number;
  severityBreakdown?: {
    cosmetic: number;
    minor: number;
    major: number;
    critical: number;
  };
  lastActivity?: string | null;
}

interface BugHuntLeaderboardProps {
  entries: LeaderboardEntry[];
  seasons?: { id: number; name: string; isActive: boolean }[];
  selectedSeasonId?: number;
  onSeasonChange?: (seasonId: number | undefined) => void;
  showSeasonSelector?: boolean;
  compact?: boolean;
  currentUserId?: string;
}

const RANK_COLORS = {
  1: { border: "border-amber-400", bg: "bg-amber-50 dark:bg-amber-900/20", accent: "#F59E0B", ring: "ring-amber-400/50" },
  2: { border: "border-gray-400", bg: "bg-gray-50 dark:bg-gray-700/30", accent: "#9CA3AF", ring: "ring-gray-400/50" },
  3: { border: "border-orange-600", bg: "bg-orange-50 dark:bg-orange-900/20", accent: "#CD7F32", ring: "ring-orange-600/50" },
} as const;

const SEVERITY_BAR_COLORS = {
  cosmetic: "bg-gray-400",
  minor: "bg-blue-400",
  major: "bg-orange-400",
  critical: "bg-red-500",
};

function RankIcon({ rank, size = "md" }: { rank: number; size?: "sm" | "md" | "lg" }) {
  const sizeClasses = { sm: "w-4 h-4", md: "w-5 h-5", lg: "w-7 h-7" };
  if (rank === 1) return <Crown className={sizeClasses[size]} style={{ color: "#F59E0B" }} />;
  if (rank === 2) return <Medal className={sizeClasses[size]} style={{ color: "#9CA3AF" }} />;
  if (rank === 3) return <Medal className={sizeClasses[size]} style={{ color: "#CD7F32" }} />;
  return <span className="text-sm font-semibold text-gray-500 dark:text-gray-400">#{rank}</span>;
}

function Avatar({
  url,
  name,
  size = "md",
}: {
  url: string | null;
  name: string | null;
  size?: "sm" | "md" | "lg" | "xl";
}) {
  const sizeClasses = {
    sm: "w-8 h-8 text-xs",
    md: "w-10 h-10 text-sm",
    lg: "w-14 h-14 text-lg",
    xl: "w-16 h-16 text-xl",
  };

  const imageSizes = { sm: 32, md: 40, lg: 56, xl: 64 };

  const fallbackLetter = (name || "?").charAt(0).toUpperCase();

  if (url) {
    return (
      <SafeImage
        src={url}
        alt={name || "User"}
        width={imageSizes[size]}
        height={imageSizes[size]}
        className={cn(sizeClasses[size], "rounded-full object-cover flex-shrink-0")}
      />
    );
  }

  return (
    <div
      className={cn(
        sizeClasses[size],
        "rounded-full flex-shrink-0 flex items-center justify-center",
        "bg-accent-100 dark:bg-accent-900/40 text-accent-600 dark:text-accent-400 font-bold"
      )}
    >
      {fallbackLetter}
    </div>
  );
}

function SeverityMiniBar({ breakdown }: { breakdown: { cosmetic: number; minor: number; major: number; critical: number } }) {
  const total = breakdown.cosmetic + breakdown.minor + breakdown.major + breakdown.critical;
  if (total === 0) return null;

  return (
    <div className="flex h-1.5 rounded-full overflow-hidden w-16" title={`C:${breakdown.cosmetic} Mi:${breakdown.minor} Ma:${breakdown.major} Cr:${breakdown.critical}`}>
      {(["cosmetic", "minor", "major", "critical"] as const).map((sev) => {
        const pct = (breakdown[sev] / total) * 100;
        if (pct === 0) return null;
        return (
          <div
            key={sev}
            className={cn(SEVERITY_BAR_COLORS[sev], "transition-all duration-500")}
            style={{ width: `${pct}%` }}
          />
        );
      })}
    </div>
  );
}

function SeasonPills({
  seasons,
  selectedSeasonId,
  onSeasonChange,
}: {
  seasons: { id: number; name: string; isActive: boolean }[];
  selectedSeasonId: number | undefined;
  onSeasonChange: (seasonId: number | undefined) => void;
}) {
  const t = useTranslations("bugHunters");

  return (
    <div className="flex items-center gap-1.5 flex-wrap">
      <button
        onClick={() => onSeasonChange(undefined)}
        className={cn(
          "px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200",
          selectedSeasonId == null
            ? "bg-accent-500 text-white shadow-sm"
            : "bg-gray-100 text-gray-600 dark:bg-primary-700 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-primary-600"
        )}
      >
        {t("allTime")}
      </button>
      {seasons.map((season) => (
        <button
          key={season.id}
          onClick={() => onSeasonChange(season.id)}
          className={cn(
            "px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 flex items-center gap-1.5",
            selectedSeasonId === season.id
              ? "bg-accent-500 text-white shadow-sm"
              : "bg-gray-100 text-gray-600 dark:bg-primary-700 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-primary-600"
          )}
        >
          {season.isActive && (
            <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse-soft" />
          )}
          {season.name}
        </button>
      ))}
    </div>
  );
}

function PodiumCard({ entry }: { entry: LeaderboardEntry }) {
  const t = useTranslations("bugHunters");
  const colors = RANK_COLORS[entry.rank as 1 | 2 | 3];
  const isFirst = entry.rank === 1;

  return (
    <div
      className={cn(
        "flex flex-col items-center rounded-xl border-2 transition-all duration-300 card-hover relative overflow-hidden",
        isFirst ? "p-5 sm:p-8 sm:scale-110 sm:-mt-4" : "p-4 sm:p-6",
        colors.border,
        isFirst ? "glass-card gradient-border-animated" : "glass-card",
      )}
    >
      {/* Rank badge */}
      <div className={cn("mb-3", isFirst && "animate-pulse-soft")}>
        <RankIcon rank={entry.rank} size={isFirst ? "lg" : "md"} />
      </div>

      {/* Avatar with ring effect */}
      <div className="relative mb-3">
        <div className={cn(
          "rounded-full p-0.5",
          isFirst && "ring-2 ring-offset-2 ring-offset-transparent animate-glow-pulse",
          colors.ring
        )}>
          <Avatar url={entry.avatarUrl} name={entry.displayName || entry.username} size={isFirst ? "xl" : "lg"} />
        </div>
        {isFirst && (
          <Trophy
            className="absolute -top-3 -right-3 w-6 h-6 drop-shadow-lg"
            style={{ color: "#F59E0B" }}
            aria-hidden="true"
          />
        )}
      </div>

      <p className={cn(
        "font-display font-bold text-gray-900 dark:text-white text-center truncate max-w-full",
        isFirst ? "text-base sm:text-lg" : "text-sm sm:text-base"
      )}>
        {entry.displayName || entry.username || t("anonymous")}
      </p>

      {/* Score - prominent */}
      <p className={cn(
        "font-display font-black mt-2",
        isFirst ? "text-2xl sm:text-3xl neon-text-subtle" : "text-xl sm:text-2xl"
      )} style={{ color: colors.accent }}>
        {entry.totalScore}
      </p>
      <p className="text-xs text-gray-500 dark:text-gray-400 -mt-0.5">{t("points")}</p>

      {/* Bug stats */}
      <div className="mt-3 flex items-center gap-3 text-xs text-gray-600 dark:text-gray-400">
        <span className="flex items-center gap-1">
          <Bug className="w-3.5 h-3.5" aria-hidden="true" />
          {entry.bugsFound}
        </span>
        {(entry.criticalBugs ?? 0) > 0 && (
          <span className="flex items-center gap-1 text-red-500 font-semibold">
            <AlertTriangle className="w-3 h-3" aria-hidden="true" />
            {entry.criticalBugs}
          </span>
        )}
      </div>

      {/* Severity mini-bar */}
      {entry.severityBreakdown && (
        <div className="mt-2">
          <SeverityMiniBar breakdown={entry.severityBreakdown} />
        </div>
      )}
    </div>
  );
}

function UnclaimedPodiumSlot({ rank }: { rank: number }) {
  const t = useTranslations("bugHunters");
  const colors = RANK_COLORS[rank as 1 | 2 | 3];

  return (
    <div
      className={cn(
        "flex flex-col items-center p-4 sm:p-6 rounded-xl border-2 border-dashed transition-shadow",
        colors.border,
        "bg-gray-50/50 dark:bg-primary-800/50 opacity-60"
      )}
    >
      <div className="mb-2">
        <RankIcon rank={rank} />
      </div>
      <div className={cn(
        "w-14 h-14 rounded-full mb-3 skeleton-shimmer-accent",
        "bg-gray-200 dark:bg-primary-700"
      )} />
      <p className="text-sm font-medium text-gray-400 dark:text-gray-500 italic">
        {t("unclaimed")}
      </p>
      <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
        {t("beTheFirst")}
      </p>
    </div>
  );
}

function LeaderboardTable({
  entries,
  compact,
  currentUserId,
}: {
  entries: LeaderboardEntry[];
  compact: boolean;
  currentUserId?: string;
}) {
  const t = useTranslations("bugHunters");

  return (
    <div className="overflow-x-auto">
      <table className="w-full" role="table">
        <thead>
          <tr className="border-b border-gray-200 dark:border-primary-700">
            <th
              scope="col"
              className={cn(
                "text-left font-medium text-gray-500 dark:text-gray-400 pb-3 uppercase tracking-wider",
                compact ? "text-[10px] px-2" : "text-xs px-3"
              )}
            >
              {t("rank")}
            </th>
            <th
              scope="col"
              className={cn(
                "text-left font-medium text-gray-500 dark:text-gray-400 pb-3 uppercase tracking-wider",
                compact ? "text-[10px] px-2" : "text-xs px-3"
              )}
            >
              {t("hunter")}
            </th>
            {!compact && (
              <th
                scope="col"
                className="text-center font-medium text-gray-500 dark:text-gray-400 pb-3 text-xs px-3 uppercase tracking-wider hidden sm:table-cell"
              >
                {t("severity")}
              </th>
            )}
            <th
              scope="col"
              className={cn(
                "text-right font-medium text-gray-500 dark:text-gray-400 pb-3 uppercase tracking-wider",
                compact ? "text-[10px] px-2" : "text-xs px-3"
              )}
            >
              {t("bugsFound")}
            </th>
            <th
              scope="col"
              className={cn(
                "text-right font-medium text-gray-500 dark:text-gray-400 pb-3 uppercase tracking-wider",
                compact ? "text-[10px] px-2" : "text-xs px-3"
              )}
            >
              {t("score")}
            </th>
          </tr>
        </thead>
        <tbody className="stagger-fade">
          {entries.map((entry) => {
            const isCurrentUser = currentUserId === entry.userId;
            return (
              <tr
                key={entry.userId}
                className={cn(
                  "border-b border-gray-100 dark:border-primary-700/50 transition-colors",
                  isCurrentUser
                    ? "bg-accent-50/50 dark:bg-accent-900/10 hover:bg-accent-50 dark:hover:bg-accent-900/20"
                    : "hover:bg-gray-50 dark:hover:bg-primary-700/30"
                )}
              >
                <td className={cn("py-3", compact ? "px-2" : "px-3")}>
                  <div className="flex items-center gap-1.5">
                    <RankIcon rank={entry.rank} size="sm" />
                    {isCurrentUser && (
                      <Zap className="w-3 h-3 text-accent-500" aria-label="You" />
                    )}
                  </div>
                </td>
                <td className={cn("py-3", compact ? "px-2" : "px-3")}>
                  <div className="flex items-center gap-2">
                    <Avatar
                      url={entry.avatarUrl}
                      name={entry.displayName || entry.username}
                      size="sm"
                    />
                    <span
                      className={cn(
                        "font-medium truncate",
                        isCurrentUser
                          ? "text-accent-600 dark:text-accent-400 font-semibold"
                          : "text-gray-900 dark:text-white",
                        compact ? "text-xs max-w-[120px]" : "text-sm max-w-[200px]"
                      )}
                    >
                      {entry.displayName || entry.username || t("anonymous")}
                    </span>
                  </div>
                </td>
                {!compact && (
                  <td className="py-3 px-3 hidden sm:table-cell">
                    <div className="flex justify-center">
                      {entry.severityBreakdown ? (
                        <SeverityMiniBar breakdown={entry.severityBreakdown} />
                      ) : (
                        <span className="text-xs text-gray-400">-</span>
                      )}
                    </div>
                  </td>
                )}
                <td
                  className={cn(
                    "py-3 text-right text-gray-600 dark:text-gray-400",
                    compact ? "px-2 text-xs" : "px-3 text-sm"
                  )}
                >
                  <div className="flex items-center justify-end gap-1.5">
                    <Bug className="w-3.5 h-3.5" aria-hidden="true" />
                    {entry.bugsFound}
                    {(entry.criticalBugs ?? 0) > 0 && (
                      <span className="text-red-500 text-[10px] font-bold ml-0.5">
                        ({entry.criticalBugs}c)
                      </span>
                    )}
                  </div>
                </td>
                <td
                  className={cn(
                    "py-3 text-right font-bold",
                    isCurrentUser ? "text-accent-500" : "text-accent-600 dark:text-accent-400",
                    compact ? "px-2 text-xs" : "px-3 text-sm"
                  )}
                >
                  {entry.totalScore}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export function BugHuntLeaderboard({
  entries,
  seasons = [],
  selectedSeasonId,
  onSeasonChange,
  showSeasonSelector = false,
  compact = false,
  currentUserId,
}: BugHuntLeaderboardProps) {
  const t = useTranslations("bugHunters");

  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center glass-card rounded-xl">
        <div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-primary-700 flex items-center justify-center mb-4">
          <Bug className="w-8 h-8 text-gray-300 dark:text-gray-600" aria-hidden="true" />
        </div>
        <p className="text-gray-500 dark:text-gray-400 text-lg font-display font-semibold">
          {t("emptyState")}
        </p>
        <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">
          {t("emptyStateHint")}
        </p>
      </div>
    );
  }

  const podiumEntries = compact ? [] : entries.filter((e) => e.rank <= 3);
  const tableEntries = compact ? entries : entries.filter((e) => e.rank > 3);

  // Build podium with placeholders for missing positions
  const podiumSlots = compact ? [] : [2, 1, 3].map((rank) => {
    const entry = podiumEntries.find((e) => e.rank === rank);
    return { rank, entry };
  });

  return (
    <div>
      {/* Season selector pills */}
      {showSeasonSelector && seasons.length > 0 && onSeasonChange && (
        <div className="flex items-center justify-between mb-6">
          <SeasonPills
            seasons={seasons}
            selectedSeasonId={selectedSeasonId}
            onSeasonChange={onSeasonChange}
          />
        </div>
      )}

      {/* Top 3 Podium */}
      {!compact && podiumSlots.length > 0 && (
        <div className="grid grid-cols-3 gap-3 sm:gap-4 mb-8 stagger-fade items-end">
          {podiumSlots.map(({ rank, entry }) =>
            entry ? (
              <PodiumCard key={entry.userId} entry={entry} />
            ) : (
              <UnclaimedPodiumSlot key={`unclaimed-${rank}`} rank={rank} />
            )
          )}
        </div>
      )}

      {/* Remaining entries table */}
      {tableEntries.length > 0 && (
        <div
          className={cn(
            "glass-card rounded-xl",
            compact ? "p-3" : "p-4 sm:p-6"
          )}
        >
          <LeaderboardTable entries={tableEntries} compact={compact} currentUserId={currentUserId} />
        </div>
      )}
    </div>
  );
}
