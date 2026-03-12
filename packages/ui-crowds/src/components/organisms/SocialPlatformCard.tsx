import React from "react";
import { cn } from "@/lib/utils";
import { ProfileAvatar } from "../atoms";

export interface SocialPlatformStats {
  followers: number;
  following: number;
  posts?: number;
  likes?: number;
  videos?: number;
}

export interface SocialPlatformProfile {
  username?: string;
  displayName?: string;
  avatarUrl?: string;
  isVerified?: boolean;
  bio?: string;
  accountType?: string;
}

export interface SocialPlatformCardProps {
  platform: "instagram" | "tiktok";
  profile: SocialPlatformProfile;
  stats: SocialPlatformStats;
  connected: boolean;
  onConnect?: () => void;
  onDisconnect?: () => void;
  onSync?: () => void;
  isOwnProfile?: boolean;
  className?: string;
}

const formatNumber = (num: number): string => {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1).replace(/\.0$/, "") + "M";
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1).replace(/\.0$/, "") + "K";
  }
  return num.toString();
};

const PlatformIcon: React.FC<{
  platform: "instagram" | "tiktok";
  className?: string;
}> = ({ platform, className }) => {
  if (platform === "instagram") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        className={cn("w-5 h-5", className)}
      >
        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={cn("w-5 h-5", className)}
    >
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
    </svg>
  );
};

const VerifiedBadge: React.FC = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 text-primary">
    <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z" />
  </svg>
);

/**
 * Organism: SocialPlatformCard
 * Displays a connected social media platform with profile info and stats
 */
export const SocialPlatformCard: React.FC<SocialPlatformCardProps> = ({
  platform,
  profile,
  stats,
  connected,
  onConnect,
  onDisconnect,
  onSync,
  isOwnProfile = false,
  className,
}) => {
  const platformColor =
    platform === "instagram"
      ? "from-purple-500 via-pink-500 to-orange-500"
      : "from-cyan-400 to-pink-500";

  const platformName = platform === "instagram" ? "Instagram" : "TikTok";

  if (!connected) {
    const isClickable = isOwnProfile && onConnect;
    const CardWrapper = isClickable ? "button" : "div";

    return (
      <CardWrapper
        onClick={isClickable ? onConnect : undefined}
        className={cn(
          "bg-card rounded-xl p-6 flex flex-col items-center justify-center min-h-[200px] w-full text-left",
          "border transition-all duration-200",
          isClickable &&
            "cursor-pointer hover:scale-[1.02] hover:shadow-lg active:scale-[0.98]",
          className,
        )}
        style={{
          borderColor: "var(--color-primary)",
          boxShadow:
            "0 4px 20px rgba(var(--color-primary-rgb, 220, 55, 148), 0.1)",
        }}
      >
        <div
          className={cn(
            "w-16 h-16 rounded-full bg-gradient-to-r flex items-center justify-center mb-4",
            platformColor,
          )}
        >
          <PlatformIcon platform={platform} className="text-white w-8 h-8" />
        </div>
        <h3 className="text-lg font-semibold text-foreground mb-2">
          {platformName}
        </h3>
        <p className="text-sm text-nav-accent-dim text-center">
          {isOwnProfile
            ? `Connect your ${platformName} account to display your stats`
            : `${platformName} not connected`}
        </p>
        {isClickable && (
          <span
            className={cn(
              "mt-4 px-4 py-2 rounded-lg text-white text-sm font-medium bg-gradient-to-r",
              platformColor,
            )}
          >
            Connect {platformName}
          </span>
        )}
      </CardWrapper>
    );
  }

  const displayName = profile.displayName || profile.username || "Unknown User";
  const handle = profile.username ? `@${profile.username}` : "";

  return (
    <div
      className={cn("bg-card rounded-xl overflow-hidden border", className)}
      style={{
        borderColor: "var(--color-primary)",
        boxShadow:
          "0 4px 20px rgba(var(--color-primary-rgb, 220, 55, 148), 0.1)",
      }}
    >
      {/* Header with gradient */}
      <div className={cn("h-16 bg-gradient-to-r relative", platformColor)}>
        <div className="absolute top-2 left-2">
          <PlatformIcon platform={platform} className="text-white w-6 h-6" />
        </div>
      </div>

      {/* Profile Info */}
      <div className="px-6 pb-6 -mt-8">
        <div className="flex items-end gap-4 mb-4">
          <ProfileAvatar
            src={profile.avatarUrl}
            alt={displayName}
            size={64}
            className="border-4 border-card"
          />
          <div className="flex-1 pb-1">
            <div className="flex items-center gap-1">
              <h3 className="font-semibold text-foreground">{displayName}</h3>
              {profile.isVerified && <VerifiedBadge />}
            </div>
            {handle && <p className="text-sm text-nav-accent-dim">{handle}</p>}
          </div>
        </div>

        {profile.bio && (
          <p className="text-sm text-nav-accent-dim mb-4 line-clamp-2">
            {profile.bio}
          </p>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {platform === "instagram" ? (
            <>
              <StatItem label="Posts" value={stats.posts || 0} />
              <StatItem label="Followers" value={stats.followers} />
              <StatItem label="Following" value={stats.following} />
            </>
          ) : (
            <>
              <StatItem label="Videos" value={stats.videos || 0} />
              <StatItem label="Followers" value={stats.followers} />
              <StatItem label="Following" value={stats.following} />
              <StatItem label="Likes" value={stats.likes || 0} />
            </>
          )}
        </div>

        {/* Actions */}
        {isOwnProfile && (
          <div className="flex gap-2 mt-4 pt-4 border-t border-border">
            {onSync && (
              <button
                onClick={onSync}
                className="flex-1 px-3 py-2 rounded-lg border border-border text-sm font-medium text-foreground hover:bg-accent transition-colors"
              >
                Sync Data
              </button>
            )}
            {onDisconnect && (
              <button
                onClick={onDisconnect}
                className="px-3 py-2 rounded-lg text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors"
              >
                Disconnect
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

const StatItem: React.FC<{ label: string; value: number }> = ({
  label,
  value,
}) => (
  <div className="text-center">
    <p className="text-lg font-bold text-foreground">{formatNumber(value)}</p>
    <p className="text-xs text-nav-accent-dim">{label}</p>
  </div>
);
