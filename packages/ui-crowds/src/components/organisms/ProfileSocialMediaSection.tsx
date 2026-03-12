import React from "react";
import { cn } from "@/lib/utils";
import { Container } from "../atoms";
import {
  SocialPlatformCard,
  SocialPlatformCardProps,
} from "./SocialPlatformCard";
import {
  SocialAnalyticsSection,
  SocialAnalyticsSectionProps,
} from "./SocialAnalyticsSection";
import {
  AudienceDemographicsSection,
  AudienceDemographicsSectionProps,
} from "./AudienceDemographicsSection";

export interface InstagramSocialData {
  profile: {
    username: string;
    avatarUrl?: string;
    isVerified?: boolean;
    accountType?: string;
  };
  stats: {
    followers: number;
    following: number;
    posts: number;
  };
  analytics?: {
    reach?: number;
    reachChange?: number;
    impressions?: number;
    impressionsChange?: number;
    profileViews?: number;
    profileViewsChange?: number;
    websiteClicks?: number;
    period: string;
  };
  demographics?: {
    location: Array<{
      code: string;
      name: string;
      percentage: number;
      count: number;
    }>;
    age: Array<{
      range: string;
      percentage: number;
      count: number;
    }>;
    gender: {
      male: number;
      female: number;
      other?: number;
    };
    totalFollowers: number;
  };
}

export interface TikTokSocialData {
  profile: {
    username?: string;
    displayName: string;
    avatarUrl?: string;
    isVerified: boolean;
    bio?: string;
  };
  stats: {
    followers: number;
    following: number;
    likes: number;
    videos: number;
  };
}

export interface ProfileSocialMediaSectionProps {
  /** Instagram social data - may be undefined if not connected */
  instagram?: InstagramSocialData;
  /** TikTok social data - may be undefined if not connected */
  tiktok?: TikTokSocialData;
  /** Whether the viewer can see full analytics data */
  canViewFullData?: boolean;
  /** Whether this is the user's own profile (shows connect buttons) */
  isOwnProfile?: boolean;
  /** Handler for connecting Instagram */
  onConnectInstagram?: () => void;
  /** Handler for disconnecting Instagram */
  onDisconnectInstagram?: () => void;
  /** Handler for connecting TikTok */
  onConnectTikTok?: () => void;
  /** Handler for disconnecting TikTok */
  onDisconnectTikTok?: () => void;
  /** Handler for syncing data */
  onSync?: () => void;
  /** Whether sync is in progress */
  isSyncing?: boolean;
  /** Additional CSS classes */
  className?: string;
}

/**
 * Organism: ProfileSocialMediaSection
 * Displays connected social media platforms with analytics and demographics.
 * Shows platform cards, analytics metrics, and audience demographics charts.
 */
export const ProfileSocialMediaSection: React.FC<
  ProfileSocialMediaSectionProps
> = ({
  instagram,
  tiktok,
  canViewFullData = false,
  isOwnProfile = false,
  onConnectInstagram,
  onDisconnectInstagram,
  onConnectTikTok,
  onDisconnectTikTok,
  onSync,
  isSyncing,
  className,
}) => {
  const hasInstagram = !!instagram;
  const hasTikTok = !!tiktok;
  const hasAnyConnection = hasInstagram || hasTikTok;

  // Build Instagram platform card props
  const instagramCardProps: SocialPlatformCardProps | undefined = instagram
    ? {
        platform: "instagram",
        profile: {
          username: instagram.profile.username,
          displayName: instagram.profile.username,
          avatarUrl: instagram.profile.avatarUrl,
          isVerified: instagram.profile.isVerified,
        },
        stats: {
          followers: instagram.stats.followers,
          following: instagram.stats.following,
          posts: instagram.stats.posts,
        },
        connected: true,
        isOwnProfile: isOwnProfile,
        onDisconnect: onDisconnectInstagram,
      }
    : isOwnProfile
      ? {
          platform: "instagram",
          profile: { username: "", displayName: "" },
          stats: { followers: 0, following: 0 },
          connected: false,
          isOwnProfile: true,
          onConnect: onConnectInstagram,
        }
      : undefined;

  // Build TikTok platform card props
  const tiktokCardProps: SocialPlatformCardProps | undefined = tiktok
    ? {
        platform: "tiktok",
        profile: {
          username: tiktok.profile.username,
          displayName: tiktok.profile.displayName,
          avatarUrl: tiktok.profile.avatarUrl,
          isVerified: tiktok.profile.isVerified,
        },
        stats: {
          followers: tiktok.stats.followers,
          following: tiktok.stats.following,
          videos: tiktok.stats.videos,
          likes: tiktok.stats.likes,
        },
        connected: true,
        isOwnProfile: isOwnProfile,
        onDisconnect: onDisconnectTikTok,
      }
    : isOwnProfile
      ? {
          platform: "tiktok",
          profile: { username: "", displayName: "" },
          stats: { followers: 0, following: 0 },
          connected: false,
          isOwnProfile: true,
          onConnect: onConnectTikTok,
        }
      : undefined;

  // Build analytics props from Instagram data
  const analyticsProps: SocialAnalyticsSectionProps | undefined =
    canViewFullData && instagram?.analytics
      ? {
          title: "Instagram Analytics",
          metrics: [
            ...(instagram.analytics.reach !== undefined
              ? [
                  {
                    label: "Reach",
                    value: instagram.analytics.reach,
                    change: instagram.analytics.reachChange,
                  },
                ]
              : []),
            ...(instagram.analytics.impressions !== undefined
              ? [
                  {
                    label: "Impressions",
                    value: instagram.analytics.impressions,
                    change: instagram.analytics.impressionsChange,
                  },
                ]
              : []),
            ...(instagram.analytics.profileViews !== undefined
              ? [
                  {
                    label: "Profile Views",
                    value: instagram.analytics.profileViews,
                    change: instagram.analytics.profileViewsChange,
                  },
                ]
              : []),
            ...(instagram.analytics.websiteClicks !== undefined
              ? [
                  {
                    label: "Website Clicks",
                    value: instagram.analytics.websiteClicks,
                  },
                ]
              : []),
          ],
          period: instagram.analytics.period,
        }
      : undefined;

  // Build demographics props from Instagram data
  const demographicsProps: AudienceDemographicsSectionProps | undefined =
    canViewFullData && instagram?.demographics
      ? {
          title: "Audience Demographics",
          locations: instagram.demographics.location,
          ages: instagram.demographics.age,
          gender: instagram.demographics.gender,
          totalFollowers: instagram.demographics.totalFollowers,
        }
      : undefined;

  // If not own profile and no connections, show nothing
  if (!isOwnProfile && !hasAnyConnection) {
    return (
      <Container className={cn("text-center py-12", className)}>
        <p className="text-nav-accent-dim">
          No social media accounts connected
        </p>
      </Container>
    );
  }

  return (
    <Container className={cn("space-y-6", className)}>
      {/* Header with sync button */}
      {isOwnProfile && hasAnyConnection && (
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-foreground">
            Connected Accounts
          </h2>
          {onSync && (
            <button
              onClick={onSync}
              disabled={isSyncing}
              className={cn(
                "px-4 py-2 text-sm font-medium rounded-lg transition-colors",
                "bg-primary text-primary-foreground hover:bg-primary/90",
                "disabled:opacity-50 disabled:cursor-not-allowed",
              )}
            >
              {isSyncing ? "Syncing..." : "Sync Now"}
            </button>
          )}
        </div>
      )}

      {/* Platform Cards Grid */}
      <div className="grid gap-6 md:grid-cols-2">
        {instagramCardProps && <SocialPlatformCard {...instagramCardProps} />}
        {tiktokCardProps && <SocialPlatformCard {...tiktokCardProps} />}
      </div>

      {/* Analytics Section - Only shown if canViewFullData and Instagram has analytics */}
      {analyticsProps && analyticsProps.metrics.length > 0 && (
        <SocialAnalyticsSection {...analyticsProps} />
      )}

      {/* Demographics Section - Only shown if canViewFullData and Instagram has demographics */}
      {demographicsProps && (
        <AudienceDemographicsSection {...demographicsProps} />
      )}

      {/* Limited visibility notice */}
      {!canViewFullData && hasInstagram && !isOwnProfile && (
        <Container className="bg-muted/50 rounded-xl p-4 text-center">
          <p className="text-sm text-nav-accent-dim">
            Upgrade to Business Pro to see full analytics and demographics
          </p>
        </Container>
      )}
    </Container>
  );
};
