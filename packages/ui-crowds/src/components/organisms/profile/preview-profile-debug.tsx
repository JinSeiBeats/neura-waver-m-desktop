"use client";

import React from "react";
import {
  Container,
  ProfileAvatar,
  StatCard,
  TagList,
  StarRatings,
  Separator,
  CustomCard,
  Image as CrowdsImage,
  ProfileGallery,
  UserAttributesSidebar,
} from "../../../index";
import {
  Instagram,
  MapPin,
  Link as LinkIcon,
  TrendingUp,
  Users,
  DollarSign,
  Star,
  Camera,
  Briefcase,
  ChevronLeft,
} from "lucide-react";

interface ProfileData {
  id: string;
  name?: string | null;
  username?: string | null;
  role?: string | null;
  image?: string | null;
  instagramHandle?: string | null;
  instagramProfilePictureUrl?: string | null;
  instagramFollowersCount?: number | null;
  bio?: string | null;
  website?: string | null;
  location?: string | null;
  interests?: string[] | null;
  portfolioItems?: any[] | null;
  instagramConnected?: boolean;
  instagramAccountType?: string | null;
  instagramFollowingCount?: number | null;
  instagramMediaCount?: number | null;
  averageRating?: number | null;
  reviewCount?: number | null;
  certification?: string | null;
  keyHighlights?: string[] | null;
  tagline?: string | null;
  languagesSpoken?: string[] | null;
  personalityTraits?: string[] | null;
  contentStyles?: string[] | null;
  targetAudience?: string | null;
  isCertified?: boolean | null;
  certificationDate?: string | null;
}

interface PreviewProfileProps {
  profile: ProfileData;
  loading?: boolean;
  error?: string | null;
  onBack?: () => void;
}

// Debug utility to ensure safe string rendering
const safeRender = (value: any, fallback: string = ""): string => {
  if (value === null || value === undefined) return fallback;
  if (typeof value === "string") return value;
  if (typeof value === "number") return String(value);
  if (typeof value === "boolean") return String(value);
  console.warn("⚠️ Non-primitive value detected:", typeof value, value);
  return fallback;
};

// Debug utility to ensure safe array
const safeArray = (value: any): string[] => {
  if (!Array.isArray(value)) return [];
  return value.filter((item) => typeof item === "string");
};

export function PreviewProfileDebug({
  profile,
  loading,
  error,
  onBack,
}: PreviewProfileProps) {
  console.log("🔍 PreviewProfileDebug - Profile data:", {
    id: profile?.id,
    name: typeof profile?.name,
    username: typeof profile?.username,
    tagline: typeof profile?.tagline,
    location: typeof profile?.location,
    bio: typeof profile?.bio,
    website: typeof profile?.website,
    interests: Array.isArray(profile?.interests),
    portfolioItems: Array.isArray(profile?.portfolioItems),
  });

  if (loading) {
    return (
      <Container className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-nav-accent-dim">Loading profile...</p>
        </div>
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="text-red-500 mb-4">❌</div>
          <h2 className="text-xl font-semibold mb-2">Profile Not Found</h2>
          <p className="text-nav-accent-dim mb-4">{safeRender(error)}</p>
          {onBack && (
            <button
              onClick={onBack}
              className="flex items-center gap-2 text-primary hover:underline mx-auto"
            >
              <ChevronLeft className="w-4 h-4" />
              Go Back
            </button>
          )}
        </div>
      </Container>
    );
  }

  if (!profile) {
    return (
      <Container className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-nav-accent-dim">No profile data available</p>
        </div>
      </Container>
    );
  }

  return (
    <Container className="max-w-6xl mx-auto py-8 px-4">
      {/* Back Button */}
      {onBack && (
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-nav-accent-dim hover:text-foreground mb-6 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          Back to Discovery
        </button>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Profile Content - ISOLATED TEST */}
        <div className="lg:col-span-2 space-y-6">
          {/* MINIMAL Profile Header Test */}
          <CustomCard className="p-6">
            <div className="flex flex-col md:flex-row gap-6">
              <div className="flex-shrink-0">
                <ProfileAvatar
                  src={
                    safeRender(profile.image) ||
                    safeRender(profile.instagramProfilePictureUrl)
                  }
                  alt={safeRender(profile.name, "Profile")}
                  size={96}
                />
              </div>
              <div className="flex-1 space-y-4">
                <div>
                  <h1 className="text-3xl font-bold">
                    {safeRender(profile.name, "Unknown User")}
                  </h1>
                  {profile.username && (
                    <p className="text-lg text-nav-accent-dim mb-2">
                      @{safeRender(profile.username)}
                    </p>
                  )}
                  <p className="text-lg text-nav-accent-dim">
                    {safeRender(profile.tagline)}
                  </p>
                </div>

                {/* SAFE LOCATION RENDERING */}
                {profile.location && (
                  <div className="flex items-center gap-2 text-nav-accent-dim">
                    <MapPin className="w-4 h-4" />
                    <span>{safeRender(profile.location)}</span>
                  </div>
                )}

                {/* SAFE INSTAGRAM HANDLE RENDERING */}
                {profile.instagramHandle && (
                  <div className="flex items-center gap-2 text-nav-accent-dim">
                    <Instagram className="w-4 h-4" />
                    <span>@{safeRender(profile.instagramHandle)}</span>
                  </div>
                )}

                {/* SAFE WEBSITE RENDERING */}
                {profile.website && (
                  <div className="flex items-center gap-2 text-nav-accent-dim">
                    <LinkIcon className="w-4 h-4" />
                    <a
                      href={safeRender(profile.website)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:underline"
                    >
                      {safeRender(profile.website)}
                    </a>
                  </div>
                )}

                {/* DISABLED STAR RATINGS FOR TESTING */}
                {profile.averageRating &&
                  typeof profile.averageRating === "number" && (
                    <div className="flex items-center gap-2">
                      <div className="text-sm text-nav-accent-dim">
                        Rating: {profile.averageRating.toFixed(1)}(
                        {safeRender(profile.reviewCount, "0")} reviews)
                      </div>
                      {/* StarRatings temporarily disabled for testing */}
                      {/* <StarRatings
                                            rating={profile.averageRating}
                                            maxRating={5}
                                            size="sm"
                                        /> */}
                    </div>
                  )}
              </div>
            </div>
          </CustomCard>

          {/* SAFE Bio Section */}
          {profile.bio && (
            <CustomCard className="p-6">
              <h2 className="text-xl font-semibold mb-4">About</h2>
              <p className="text-nav-accent-dim leading-relaxed whitespace-pre-wrap break-words">
                {safeRender(profile.bio)}
              </p>
            </CustomCard>
          )}

          {/* SAFE Stats Section */}
          {profile.instagramFollowersCount &&
            typeof profile.instagramFollowersCount === "number" && (
              <CustomCard className="p-6">
                <h2 className="text-xl font-semibold mb-4">
                  Instagram Statistics
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <StatCard
                    icon={Users}
                    label="Followers"
                    value={profile.instagramFollowersCount.toLocaleString()}
                  />
                  {profile.instagramFollowingCount &&
                    typeof profile.instagramFollowingCount === "number" && (
                      <StatCard
                        icon={TrendingUp}
                        label="Following"
                        value={profile.instagramFollowingCount.toLocaleString()}
                      />
                    )}
                  {profile.instagramMediaCount &&
                    typeof profile.instagramMediaCount === "number" && (
                      <StatCard
                        icon={Camera}
                        label="Posts"
                        value={profile.instagramMediaCount.toLocaleString()}
                      />
                    )}
                </div>
              </CustomCard>
            )}

          {/* Portfolio Gallery - TEMPORARILY DISABLED */}
          {/* {galleryItems && galleryItems.length > 0 && (
                        <CustomCard className="p-6">
                            <h2 className="text-xl font-semibold mb-4">Portfolio</h2>
                            <ProfileGallery items={galleryItems} />
                        </CustomCard>
                    )} */}
        </div>

        {/* Sidebar - TEMPORARILY DISABLED FOR TESTING */}
        <div className="space-y-6">
          <div className="p-4 border rounded-lg">
            <h3 className="font-semibold mb-2">Sidebar Disabled for Testing</h3>
            <p className="text-sm text-nav-accent-dim">
              UserAttributesSidebar temporarily disabled to isolate the error.
            </p>
            {/* <UserAttributesSidebar
                            userProfile={{
                                location: profile.location,
                                interests: safeArray(profile.interests),
                                personalityTraits: safeArray(profile.personalityTraits),
                                contentStyles: safeArray(profile.contentStyles),
                                languagesSpoken: safeArray(profile.languagesSpoken),
                                instagramHandle: profile.instagramHandle,
                                instagramFollowersCount: profile.instagramFollowersCount,
                                averageRating: profile.averageRating,
                                reviewCount: profile.reviewCount,
                                role: profile.role
                            }}
                        /> */}
          </div>
        </div>
      </div>
    </Container>
  );
}
