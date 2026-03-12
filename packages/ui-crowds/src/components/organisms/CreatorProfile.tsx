import React from "react";
import {
  Instagram,
  Youtube,
  Camera,
  Heart,
  MapPin,
  Star,
  TrendingUp,
  MessageCircle,
  Eye,
  Users,
  Tag,
  Smile,
  Film,
  Languages,
  Award,
} from "lucide-react";
import { SiTiktok } from "react-icons/si";
import { ProfileHeader } from "../molecules/ProfileHeader";
import { ProfileGallerySection } from "./ProfileGallerySection";
import { ProfileReviewsSection } from "./ProfileReviewsSection";
import { ProfileGalleryItem } from "../molecules/ProfileGallery";
import { ServiceCard } from "../molecules/ServiceCard";
import { AnalyticsGrid, AnalyticsMetric } from "../molecules/AnalyticsGrid";
import { ReviewCard } from "../molecules/ReviewCard";
import { TagList } from "../atoms/TagList";
import { Container } from "../atoms/Container";
import { cn } from "../..";

export interface CreatorProfileData {
  // Basic Info
  id: string;
  name: string;
  username?: string;
  avatar?: string;
  coverImage?: string;
  bio?: string;
  tagline?: string;
  location?: string;
  website?: string;

  // Social Media
  instagramHandle?: string;
  instagramFollowersCount?: number;
  instagramConnected?: boolean;
  tiktokHandle?: string;
  tiktokFollowersCount?: number;
  youtubeHandle?: string;
  youtubeSubscriberCount?: number;

  // Profile Data
  interests?: string[];
  languagesSpoken?: string[];
  personalityTraits?: string[];
  contentStyles?: string[];
  targetAudience?: string;
  keyHighlights?: string[];

  // Portfolio
  portfolioItems?: Array<{
    id: string;
    type: "image" | "video";
    url: string;
    thumbnailUrl?: string;
    caption?: string;
    views?: number;
  }>;

  // Verification & Ratings
  isCertified?: boolean;
  certificationDate?: string;
  averageRating?: number;
  reviewCount?: number;

  // Analytics (mock data)
  mockReach?: string;
  mockInteractions?: string;
  mockViews?: string;
}

export interface CreatorProfileProps {
  creator: CreatorProfileData;
  isFavorite?: boolean;
  onFavoriteToggle?: () => void;
  onContactClick?: () => void;
  onServiceSelect?: (serviceType: string) => void;
  onProfileGalleryItemClick?: (item: ProfileGalleryItem, index: number) => void;
  className?: string;
}

/**
 * Organism: CreatorProfile
 * Complete creator profile with all sections: header, gallery, services, analytics, reviews
 */
export const CreatorProfile: React.FC<CreatorProfileProps> = ({
  creator,
  isFavorite = false,
  onFavoriteToggle,
  onContactClick,
  onServiceSelect,
  onProfileGalleryItemClick,
  className,
}) => {
  // Prepare social handles
  const socialHandles = [];

  if (creator.instagramHandle) {
    socialHandles.push({
      platform: "Instagram",
      handle: creator.instagramHandle,
      url: `https://instagram.com/${creator.instagramHandle}`,
      icon: Instagram,
      verified: creator.instagramConnected,
      followerCount: creator.instagramFollowersCount,
    });
  }

  if (creator.tiktokHandle) {
    socialHandles.push({
      platform: "TikTok",
      handle: creator.tiktokHandle,
      url: `https://tiktok.com/@${creator.tiktokHandle}`,
      icon: SiTiktok, // Using official TikTok icon from react-icons/si
      followerCount: creator.tiktokFollowersCount,
    });
  }

  if (creator.youtubeHandle) {
    socialHandles.push({
      platform: "YouTube",
      handle: creator.youtubeHandle,
      url: `https://youtube.com/@${creator.youtubeHandle}`,
      icon: Youtube,
      followerCount: creator.youtubeSubscriberCount,
    });
  }

  // Prepare verifications
  const verifications = [];
  if (creator.isCertified) {
    verifications.push({
      type: "certified" as const,
      text: "Certified Creator",
      date: creator.certificationDate,
    });
  }

  // Prepare stats
  const stats = [];
  if (creator.averageRating != null && creator.reviewCount) {
    stats.push({
      label: "Rating",
      value: `${creator.averageRating.toFixed(1)} (${creator.reviewCount})`,
    });
  }
  if (creator.instagramFollowersCount) {
    stats.push({
      label: "Followers",
      value: creator.instagramFollowersCount.toLocaleString(),
    });
  }

  // Prepare analytics metrics
  const analyticsMetrics: AnalyticsMetric[] = [
    {
      label: "Reach",
      value: creator.mockReach || "N/A",
      icon: TrendingUp,
      trend: { value: "12%", isPositive: true },
    },
    {
      label: "Interactions",
      value: creator.mockInteractions || "N/A",
      icon: MessageCircle,
      trend: { value: "8%", isPositive: true },
    },
    {
      label: "Views",
      value: creator.mockViews || "N/A",
      icon: Eye,
      trend: { value: "15%", isPositive: true },
    },
    {
      label: "Followers",
      value: creator.instagramFollowersCount?.toLocaleString() || "N/A",
      icon: Users,
      trend: { value: "3%", isPositive: true },
    },
  ];

  // Prepare gallery items
  const galleryItems: ProfileGalleryItem[] =
    creator.portfolioItems?.map((item) => ({
      id: item.id,
      type: item.type,
      url: item.url,
      thumbnailUrl: item.thumbnailUrl,
      caption: item.caption,
      views: item.views,
    })) || [];

  return (
    <div className={cn("space-y-6", className)}>
      {/* Profile Header */}
      <ProfileHeader
        name={creator.name}
        username={creator.username}
        avatar={creator.avatar}
        coverImage={creator.coverImage}
        location={creator.location}
        website={creator.website}
        bio={creator.bio}
        socialHandles={socialHandles}
        verifications={verifications}
        stats={stats}
        isFavorite={isFavorite}
        onFavoriteToggle={onFavoriteToggle}
        onContactClick={onContactClick}
      />

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left Column - Details & Tags */}
        <div className="space-y-6">
          {/* About Section */}
          {(creator.tagline || creator.keyHighlights?.length) && (
            <Container
              className="bg-card rounded-xl border p-6"
              style={{ borderColor: "var(--color-primary)" }}
            >
              <h3 className="text-lg font-semibold text-foreground mb-4">
                {creator.tagline || "About Me"}
              </h3>

              {creator.keyHighlights && creator.keyHighlights.length > 0 && (
                <div className="space-y-2">
                  {creator.keyHighlights.map((highlight, index) => (
                    <div
                      key={index}
                      className="flex items-start gap-2 text-sm text-nav-accent-dim"
                    >
                      <span className="text-primary">•</span>
                      <span>{highlight}</span>
                    </div>
                  ))}
                </div>
              )}

              {creator.targetAudience && (
                <div className="mt-4 pt-4 border-t border-accent-dim">
                  <h4 className="text-sm font-medium text-foreground mb-2">
                    Target Audience
                  </h4>
                  <p className="text-sm text-nav-accent-dim">
                    {creator.targetAudience}
                  </p>
                </div>
              )}
            </Container>
          )}

          {/* Tags & Interests */}
          <Container
            className="bg-card rounded-xl border p-6 space-y-4"
            style={{ borderColor: "var(--color-primary)" }}
          >
            <TagList
              label="Interests"
              tags={creator.interests || []}
              icon={Tag}
              maxDisplay={8}
            />

            <TagList
              label="Personality"
              tags={creator.personalityTraits || []}
              icon={Smile}
              variant="secondary"
              maxDisplay={6}
            />

            <TagList
              label="Content Style"
              tags={creator.contentStyles || []}
              icon={Film}
              variant="outline"
              maxDisplay={6}
            />

            <TagList
              label="Languages"
              tags={creator.languagesSpoken || []}
              icon={Languages}
              maxDisplay={4}
            />
          </Container>
        </div>

        {/* Right Column - Gallery & Services */}
        <div className="lg:col-span-2 space-y-6">
          {/* Portfolio Gallery */}
          {galleryItems.length > 0 && (
            <ProfileGallerySection
              title="Portfolio"
              images={galleryItems.map((item) => ({
                src: item.thumbnailUrl || item.url,
                alt: item.caption || "Portfolio item",
                id: item.id,
              }))}
              onImageClick={(image, index) =>
                onProfileGalleryItemClick?.(galleryItems[index], index)
              }
            />
          )}

          {/* Services */}
          <Container
            className="bg-card rounded-xl border p-6"
            style={{ borderColor: "var(--color-primary)" }}
          >
            <h3 className="text-lg font-semibold text-foreground mb-6">
              Services
            </h3>

            <div className="grid sm:grid-cols-2 gap-4">
              <ServiceCard
                title="Instagram Post"
                description="Professional Instagram content creation"
                priceRange={{ from: 50, currency: "€" }}
                icon={Instagram}
                iconColor="#E4405F"
                features={[
                  "High-quality content",
                  "Stories included",
                  "2 revisions",
                ]}
                deliveryTime="3-5 days"
                revisions={2}
                onSelect={() => onServiceSelect?.("instagram")}
              />

              <ServiceCard
                title="UGC Content"
                description="User-generated content creation"
                priceRange={{ from: 75, currency: "€" }}
                icon={Camera}
                iconColor="#10B981"
                features={[
                  "Authentic content",
                  "Multiple formats",
                  "3 revisions",
                ]}
                deliveryTime="5-7 days"
                revisions={3}
                onSelect={() => onServiceSelect?.("ugc")}
              />

              <ServiceCard
                title="Content Package"
                description="UGC & Instagram combined package"
                priceRange={{ from: 150, currency: "€" }}
                icon={Star}
                iconColor="#8B5CF6"
                popular
                features={[
                  "Instagram post",
                  "UGC content",
                  "Stories",
                  "Extended usage rights",
                ]}
                deliveryTime="7-10 days"
                revisions={5}
                onSelect={() => onServiceSelect?.("package")}
              />

              <ServiceCard
                title="Custom Project"
                description="Tailored content solution"
                icon={Award}
                iconColor="#F59E0B"
                features={[
                  "Custom requirements",
                  "Flexible pricing",
                  "Direct consultation",
                ]}
                onSelect={() => onServiceSelect?.("custom")}
              />
            </div>
          </Container>

          {/* Analytics */}
          <AnalyticsGrid
            title="Performance Analytics"
            metrics={analyticsMetrics}
            period="Monthly"
            disclaimer="Analytics data is illustrative and based on estimated performance metrics."
          />

          {/* Reviews Section */}
          <ProfileReviewsSection
            reviewStats={{
              overallRating: creator.averageRating || 0,
              breakdown: [],
            }}
            reviews={[]}
            className="max-w-none min-h-0"
          />
        </div>
      </div>
    </div>
  );
};
