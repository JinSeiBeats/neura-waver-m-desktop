import React from "react";
import { ProfilePageTemplate, ProfilePageTemplateProps } from "../templates";

// Re-export ProfilePageTemplateProps for external use
export type { ProfilePageTemplateProps } from "../templates";

/**
 * Props for ProfilePage
 * @param userId - Optional user ID to load profile data for
 * @param profileData - Optional profile data override
 * @param onBackClick - Handler for back button click
 * @param showBackButton - Whether to show the back button
 * @param className - Additional CSS classes
 * @param style - Custom inline styles
 */
export interface ProfilePageProps {
  userId?: string;
  profileData?: Partial<ProfilePageTemplateProps>;
  onBackClick?: () => void;
  showBackButton?: boolean;
  className?: string;
  style?: React.CSSProperties;
  mobileTopOffset?: number;
  onSidebarChange?: (position: "left" | "right" | null) => void;
}

/**
 * Page: ProfilePage
 * A comprehensive profile page component using the ProfilePageTemplate.
 * Features all profile sections with two-column layout as per the Figma design:
 * Left column: ProfileInfoSection, ProfileAboutSection, ProfileGallerySection,
 * ProfileBookingSection, Banner section, and ReviewsSection.
 * Right column: UserAttributesSidebar or MarketingContainer.
 *
 * This component requires profileData to be passed in as a prop.
 */
export const ProfilePage: React.FC<ProfilePageProps> = ({
  userId,
  profileData,
  onBackClick,
  showBackButton = true,
  className,
  style,
  mobileTopOffset = 0,
  onSidebarChange,
}) => {
  if (!profileData) {
    throw new Error("ProfilePage requires profileData prop");
  }

  const finalProfileData: ProfilePageTemplateProps = {
    ...(profileData as ProfilePageTemplateProps),
    showBackButton,
    onBackClick:
      onBackClick ||
      (() => {
        console.log("Back button clicked");
        // Default back behavior - could navigate to previous page
        if (typeof window !== "undefined" && window.history.length > 1) {
          window.history.back();
        }
      }),
  };

  // Log for debugging in development
  if (process.env.NODE_ENV === "development") {
    console.log("[ProfilePage] Rendering with data:", {
      userId,
      hasProfileData: !!profileData,
      showBackButton,
      hasUserAttributesSidebar: !!finalProfileData.userAttributesSidebar,
      hasMarketingContainer: !!finalProfileData.marketingContainer,
    });
  }

  return (
    <ProfilePageTemplate
      {...finalProfileData}
      className={className}
      style={style}
      mobileTopOffset={mobileTopOffset}
      onSidebarChange={onSidebarChange}
    />
  );
};

/**
 * Export the component and its props interface
 */
export default ProfilePage;
