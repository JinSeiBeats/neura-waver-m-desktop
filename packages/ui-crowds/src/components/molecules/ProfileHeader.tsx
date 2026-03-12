import React from "react";
import { Heart, MapPin, ExternalLink } from "lucide-react";
import { ProfileAvatar } from "../atoms/ProfileAvatar";
import { SocialHandle, IconComponent } from "../atoms/SocialHandle";
import { VerificationBadge } from "../atoms/VerificationBadge";
import { Container } from "../atoms/Container";
import { CustomButton } from "../atoms/CustomButton";
import { cn } from "../..";

export interface ProfileHeaderProps {
  name: string;
  username?: string;
  avatar?: string;
  coverImage?: string;
  location?: string;
  website?: string;
  bio?: string;
  socialHandles?: Array<{
    platform: string;
    handle: string;
    url?: string;
    icon?: IconComponent;
    verified?: boolean;
    followerCount?: number;
  }>;
  verifications?: Array<{
    type: "certified" | "verified" | "premium";
    text?: string;
    date?: string;
  }>;
  stats?: Array<{
    label: string;
    value: string | number;
  }>;
  isFavorite?: boolean;
  onFavoriteToggle?: () => void;
  onContactClick?: () => void;
  className?: string;
}

/**
 * Molecule: ProfileHeader
 * Complete profile header with avatar, cover, social links, and key information
 */
export const ProfileHeader: React.FC<ProfileHeaderProps> = ({
  name,
  username,
  avatar,
  coverImage,
  location,
  website,
  bio,
  socialHandles = [],
  verifications = [],
  stats = [],
  isFavorite = false,
  onFavoriteToggle,
  onContactClick,
  className,
}) => {
  return (
    <Container
      className={cn("bg-card rounded-xl overflow-hidden border", className)}
      style={{ borderColor: "var(--color-primary)" }}
    >
      {/* Cover Image */}
      {coverImage && (
        <div className="relative h-32 sm:h-40 lg:h-48 w-full overflow-hidden">
          <img
            src={coverImage}
            alt="Cover"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />

          {/* Favorite Button */}
          <div className="absolute top-4 right-4">
            <CustomButton
              onClick={onFavoriteToggle}
              className="w-10 h-10 rounded-full bg-black/30 backdrop-blur-sm border border-white/20 flex items-center justify-center hover:bg-black/40 transition-colors"
            >
              <Heart
                size={20}
                color="white"
                fill={isFavorite ? "var(--primary)" : "transparent"}
              />
            </CustomButton>
          </div>
        </div>
      )}

      {/* Profile Content */}
      <div className="p-6">
        <div className="flex flex-col sm:flex-row gap-4 items-start">
          {/* Avatar */}
          <div className="flex-shrink-0">
            <ProfileAvatar
              src={avatar}
              alt={name}
              size={80}
              className="ring-4 ring-background"
            />
          </div>

          {/* Main Info */}
          <div className="flex-1 min-w-0">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
              <div>
                <h1 className="text-2xl font-bold text-foreground truncate">
                  {name}
                </h1>
                {username && <p className="text-nav-accent-dim">@{username}</p>}
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2">
                {onContactClick && (
                  <CustomButton onClick={onContactClick} className="px-4 py-2">
                    Contact
                  </CustomButton>
                )}
              </div>
            </div>

            {/* Location & Website */}
            <div className="flex flex-wrap items-center gap-4 text-sm text-nav-accent-dim mb-3">
              {location && (
                <div className="flex items-center gap-1">
                  <MapPin className="w-4 h-4" />
                  {location}
                </div>
              )}
              {website && (
                <a
                  href={
                    website.startsWith("http") ? website : `https://${website}`
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-primary hover:text-primary/80"
                >
                  <ExternalLink className="w-4 h-4" />
                  {website.replace(/^https?:\/\//, "")}
                </a>
              )}
            </div>

            {/* Verifications */}
            {verifications.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-3">
                {verifications.map((verification, index) => (
                  <VerificationBadge
                    key={index}
                    type={verification.type}
                    text={verification.text}
                    date={verification.date}
                  />
                ))}
              </div>
            )}

            {/* Bio */}
            {bio && (
              <p className="text-foreground leading-relaxed mb-4 whitespace-pre-wrap">
                {bio}
              </p>
            )}

            {/* Social Handles */}
            {socialHandles.length > 0 && (
              <div className="flex flex-wrap gap-4 mb-4">
                {socialHandles.map((social, index) => (
                  <SocialHandle
                    key={index}
                    platform={social.platform}
                    handle={social.handle}
                    url={social.url}
                    icon={social.icon}
                    verified={social.verified}
                    followerCount={social.followerCount}
                  />
                ))}
              </div>
            )}

            {/* Stats */}
            {stats.length > 0 && (
              <div className="flex flex-wrap gap-6 pt-3 border-t border-accent-dim">
                {stats.map((stat, index) => (
                  <div key={index} className="text-center">
                    <div className="text-xl font-bold text-foreground">
                      {typeof stat.value === "number"
                        ? stat.value.toLocaleString()
                        : stat.value}
                    </div>
                    <div className="text-xs text-nav-accent-dim">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </Container>
  );
};
