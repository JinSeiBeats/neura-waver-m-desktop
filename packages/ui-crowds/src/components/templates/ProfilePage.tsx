import React from "react";
import { ChevronLeft } from "lucide-react";
import {
  CreatorProfile,
  CreatorProfileData,
} from "../organisms/CreatorProfile";
import {
  BusinessProfile,
  BusinessProfileData,
} from "../organisms/BusinessProfile";
import { Container } from "../atoms/Container";
import { CustomButton } from "../atoms/CustomButton";
import { cn } from "../..";

export interface ProfilePageProps {
  profileType: "creator" | "business";
  profileData: CreatorProfileData | BusinessProfileData;
  loading?: boolean;
  error?: string | null;
  isFavorite?: boolean;
  showBackButton?: boolean;
  backButtonText?: string;
  backButtonHref?: string;
  onBack?: () => void;
  onFavoriteToggle?: () => void;
  onContactClick?: () => void;
  onServiceSelect?: (serviceType: string) => void;
  onServiceInquiry?: (serviceId: string) => void;
  className?: string;
  children?: React.ReactNode;
}

/**
 * Template: ProfilePage
 * Complete profile page layout with loading states, error handling, and navigation
 */
export const ProfilePage: React.FC<ProfilePageProps> = ({
  profileType,
  profileData,
  loading = false,
  error = null,
  isFavorite = false,
  showBackButton = true,
  backButtonText = "Back to Discovery",
  backButtonHref,
  onBack,
  onFavoriteToggle,
  onContactClick,
  onServiceSelect,
  onServiceInquiry,
  className,
  children,
}) => {
  // Loading State
  if (loading) {
    return (
      <div
        className={cn("container mx-auto p-4 lg:p-8 min-h-screen", className)}
      >
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center space-y-4">
            <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mx-auto" />
            <p className="text-nav-accent-dim">Loading profile...</p>
          </div>
        </div>
      </div>
    );
  }

  // Error State
  if (error) {
    return (
      <div
        className={cn("container mx-auto p-4 lg:p-8 min-h-screen", className)}
      >
        {showBackButton && (
          <div className="mb-6">
            {onBack ? (
              <CustomButton
                onClick={onBack}
                variant="ghost"
                className="flex items-center gap-2 text-nav-accent-dim hover:text-primary"
              >
                <ChevronLeft className="w-4 h-4" />
                {backButtonText}
              </CustomButton>
            ) : (
              <a
                href={backButtonHref || "/discovery"}
                className="inline-flex items-center gap-2 text-nav-accent-dim hover:text-primary transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
                {backButtonText}
              </a>
            )}
          </div>
        )}

        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center space-y-4">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto">
              <span className="text-2xl">⚠️</span>
            </div>
            <div>
              <h2 className="text-xl font-semibold text-foreground mb-2">
                Profile Not Found
              </h2>
              <p className="text-nav-accent-dim">{error}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Profile Not Found
  if (!profileData) {
    return (
      <div
        className={cn("container mx-auto p-4 lg:p-8 min-h-screen", className)}
      >
        {showBackButton && (
          <div className="mb-6">
            {onBack ? (
              <CustomButton
                onClick={onBack}
                variant="ghost"
                className="flex items-center gap-2 text-nav-accent-dim hover:text-primary"
              >
                <ChevronLeft className="w-4 h-4" />
                {backButtonText}
              </CustomButton>
            ) : (
              <a
                href={backButtonHref || "/discovery"}
                className="inline-flex items-center gap-2 text-nav-accent-dim hover:text-primary transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
                {backButtonText}
              </a>
            )}
          </div>
        )}

        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center space-y-4">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto">
              <span className="text-2xl">👤</span>
            </div>
            <div>
              <h2 className="text-xl font-semibold text-foreground mb-2">
                Profile Not Found
              </h2>
              <p className="text-nav-accent-dim">
                The {profileType} profile you're looking for doesn't exist or
                has been removed.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("container mx-auto p-4 lg:p-8 min-h-screen", className)}>
      {/* Back Navigation */}
      {showBackButton && (
        <div className="mb-6">
          {onBack ? (
            <CustomButton
              onClick={onBack}
              variant="ghost"
              className="flex items-center gap-2 text-nav-accent-dim hover:text-primary"
            >
              <ChevronLeft className="w-4 h-4" />
              {backButtonText}
            </CustomButton>
          ) : (
            <a
              href={backButtonHref || "/discovery"}
              className="inline-flex items-center gap-2 text-nav-accent-dim hover:text-primary transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
              {backButtonText}
            </a>
          )}
        </div>
      )}

      {/* Profile Content */}
      {profileType === "creator" ? (
        <CreatorProfile
          creator={profileData as CreatorProfileData}
          isFavorite={isFavorite}
          onFavoriteToggle={onFavoriteToggle}
          onContactClick={onContactClick}
          onServiceSelect={onServiceSelect}
        />
      ) : (
        <BusinessProfile
          business={profileData as BusinessProfileData}
          isFavorite={isFavorite}
          onFavoriteToggle={onFavoriteToggle}
          onContactClick={onContactClick}
          onServiceInquiry={onServiceInquiry}
        />
      )}

      {/* Additional Content */}
      {children}
    </div>
  );
};
