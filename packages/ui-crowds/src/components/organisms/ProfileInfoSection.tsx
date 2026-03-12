import React from "react";
import { cn } from "@/lib/utils";
import {
  Container,
  CustomButton,
  Image,
  ProfileAvatar,
  SocialBadge,
} from "../atoms";
import { Instagram, Users, Camera, Loader2 } from "lucide-react";
import { RatingTag, Tag } from "../molecules";

/**
 * Props for ProfileInfoSection
 * @param coverImage - Cover image configuration
 * @param avatar - Avatar configuration
 * @param name - User's display name
 * @param bio - User's bio text
 * @param socialBadges - Array of social platform badges
 * @param className - Additional CSS classes
 * @param style - Custom inline styles
 */
export interface ProfileInfoSectionProps {
  coverImage?: {
    src?: string;
    alt?: string;
  };
  avatar: {
    src?: string;
    alt?: string;
  };
  name: string;
  bio?: string;
  area?: string;
  handleBooking: () => void;
  handleConnect: () => void;
  handleCall: () => void;
  ratingData?: {
    rating: string;
    reviewCount: number;
  };
  socialBadges?: Array<{
    platform: string;
    icon?: React.ReactElement;
    type: "ugc" | "instagram" | "other";
  }>;
  className?: string;
  style?: React.CSSProperties;
  // Edit mode props
  isEditMode?: boolean;
  username?: string;
  onNameChange?: (name: string) => void;
  onUsernameChange?: (username: string) => void;
  onTaglineChange?: (tagline: string) => void;
  onAvatarUpload?: (file: File) => Promise<void>;
  onCoverUpload?: (file: File) => Promise<void>;
  isUploadingAvatar?: boolean;
  isUploadingCover?: boolean;
}

/**
 * Organism: ProfileInfoSection
 * Profile header card with cover image, overlapping avatar, name, bio, and social badges.
 * Exact dimensions: 781x419px with 199px cover height as per Figma design.
 */
export const ProfileInfoSection: React.FC<ProfileInfoSectionProps> = ({
  coverImage,
  avatar,
  name,
  bio,
  area,
  handleBooking,
  handleConnect,
  handleCall,
  ratingData,
  socialBadges = [],
  className,
  style,
  isEditMode = false,
  username,
  onNameChange,
  onUsernameChange,
  onTaglineChange,
  onAvatarUpload,
  onCoverUpload,
  isUploadingAvatar = false,
  isUploadingCover = false,
}) => {
  const defaultSocialBadges = [
    { platform: "UGC", type: "ugc" as const, icon: <Users size={16} /> },
    {
      platform: "IG",
      type: "instagram" as const,
      icon: <Instagram size={16} />,
    },
  ];

  const badges = socialBadges.length > 0 ? socialBadges : defaultSocialBadges;

  // Default sample cover image if none provided - using a beautiful gradient abstract background
  const defaultCoverImage =
    "https://images.unsplash.com/photo-1557683316-973673baf926?w=1200&h=400&fit=crop";

  return (
    <Container
      className={cn(
        "bg-card rounded-xl shadow-sm border",
        "overflow-hidden",
        // Full width, auto height
        "w-full",
        className,
      )}
      style={{ borderColor: "var(--color-primary)", ...style }}
    >
      {/* Cover Image Section with Avatar Overlay */}
      <div className="relative">
        {/* Cover Image Container - Responsive height */}
        <div className="relative h-[180px] sm:h-[220px] md:h-[280px] w-full overflow-hidden group">
          {/* Always show an image - either provided or default sample */}
          <>
            <Image
              src={coverImage?.src || defaultCoverImage}
              alt={coverImage?.alt || "Profile cover"}
              className="w-full h-full object-cover"
            />
            {/* Overlay gradient for better text visibility on images */}
            <div className="absolute inset-0 bg-gradient-to-b from-black/20 to-black/40" />

            {/* Upload overlay - only shown in edit mode */}
            {isEditMode && onCoverUpload && (
              <label className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) onCoverUpload(file);
                  }}
                  disabled={isUploadingCover}
                />
                <div className="flex flex-col items-center gap-2 text-white">
                  {isUploadingCover ? (
                    <>
                      <Loader2 className="w-8 h-8 animate-spin" />
                      <span className="text-sm font-medium">Uploading...</span>
                    </>
                  ) : (
                    <>
                      <Camera className="w-8 h-8" />
                      <span className="text-sm font-medium">Change Cover</span>
                    </>
                  )}
                </div>
              </label>
            )}
          </>

          {/* Social Badges positioned in top-left */}
          <div className="absolute top-4 left-4 flex flex-wrap gap-2 pl-xl">
            {badges.map((badge, index) => (
              <SocialBadge
                key={`${badge.type}-${index}`}
                platform={badge.platform}
                icon={badge.icon}
                className={cn(
                  // Backdrop blur effect with better visibility on image
                  "bg-card/90 backdrop-blur-sm border border-radius-md border-transparent ",
                  "text-foreground shadow-lg",
                  "hover:bg-card hover:shadow-xl",
                  // Different styling based on type
                  badge.type === "ugc" && "bg-blue-500/90 text-white",
                  badge.type === "instagram" && "bg-pink-500/90 text-white",
                )}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Profile Content - Below cover section */}
      <div className="relative px-4 sm:px-6 md:px-8 pb-4 sm:pb-6 pt-8 sm:pt-12">
        {/* Avatar, Name and Bio Area - left-aligned layout */}
        <div className="flex flex-col items-start">
          {/* Avatar positioned above name */}
          <div className="mb-3 sm:mb-4 -mt-14 sm:-mt-20 relative group">
            <ProfileAvatar
              src={avatar.src}
              alt={avatar.alt || name}
              size={124}
              className="rounded-lg"
            />

            {/* Upload overlay - only shown in edit mode */}
            {isEditMode && onAvatarUpload && (
              <label className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg cursor-pointer">
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) onAvatarUpload(file);
                  }}
                  disabled={isUploadingAvatar}
                />
                <div className="flex flex-col items-center gap-1 text-white">
                  {isUploadingAvatar ? (
                    <Loader2 className="w-6 h-6 animate-spin" />
                  ) : (
                    <>
                      <Camera className="w-6 h-6" />
                      <span className="text-xs font-medium">Change</span>
                    </>
                  )}
                </div>
              </label>
            )}
          </div>

          {/* Name and Rating */}
          <Container className="flex flex-wrap items-center gap-4 mb-2">
            {isEditMode ? (
              <div className="flex flex-col gap-2 w-full">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => onNameChange?.(e.target.value)}
                  placeholder="Your name"
                  className="text-2xl font-bold text-foreground leading-tight border border-accent-dim rounded-lg px-3 py-2 bg-background focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                />
                <input
                  type="text"
                  value={username || ""}
                  onChange={(e) => onUsernameChange?.(e.target.value)}
                  placeholder="username (without @)"
                  className="text-base text-nav-accent-dim leading-tight border border-accent-dim rounded-lg px-3 py-2 bg-background focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>
            ) : (
              <>
                <h1 className="text-2xl font-bold text-foreground leading-tight mb-2">
                  {name}
                </h1>

                {ratingData && (
                  <RatingTag
                    rating={ratingData.rating}
                    reviewCount={ratingData.reviewCount}
                    showStar={true}
                  />
                )}
              </>
            )}
          </Container>

          {/* Username display in preview mode */}
          {!isEditMode && username && (
            <div className="mb-2">
              <Tag
                text={`@${username}`}
                className="border-none cursor-default"
                textClassName="text-primary font-size-md font-weight-600"
              />
            </div>
          )}

          {/* Tagline/Bio */}
          {isEditMode ? (
            <input
              type="text"
              value={bio || ""}
              onChange={(e) => onTaglineChange?.(e.target.value)}
              placeholder="Your tagline or short bio"
              className="w-full text-foreground text-base leading-relaxed mb-2 border border-accent-dim rounded-lg px-3 py-2 bg-background focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          ) : (
            bio && (
              <p className="text-foreground text-base leading-relaxed mb-2">
                {bio}
              </p>
            )
          )}

          {/* Area */}
          {area && (
            <p className="text-nav-accent-dim text-base leading-relaxed">
              {area}
            </p>
          )}
          <Container className="flex flex-wrap gap-2 sm:gap-4 pt-2 pb-4">
            <CustomButton
              onClick={handleBooking}
              className="mt-2 sm:mt-4 bg-primary text-white px-3 sm:px-4 py-2 rounded-lg transition-colors duration-200 text-sm sm:text-base"
            >
              Buchen
            </CustomButton>
            <CustomButton
              onClick={handleConnect}
              className="mt-2 sm:mt-4 bg-card text-primary px-3 sm:px-4 py-2 rounded-lg border-2 border-primary
                                         transition-colors duration-200 hover:bg-accent text-sm sm:text-base"
            >
              Connect+
            </CustomButton>
            <CustomButton
              onClick={handleCall}
              className="mt-2 sm:mt-4 bg-card text-primary px-3 sm:px-4 py-2 rounded-lg border-2 border-primary
                                         transition-colors duration-200 hover:bg-accent text-sm sm:text-base whitespace-nowrap"
            >
              Call vereinbaren
            </CustomButton>
          </Container>
        </div>
      </div>
    </Container>
  );
};
