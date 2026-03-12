import React from "react";
import { cn } from "@/lib/utils";
import { ProfileAvatar, CustomButton } from "../atoms";

/**
 * Props for SimilarProfileCard molecule component
 */
export interface SimilarProfileCardProps {
  name: string;
  description: string;
  rating: number;
  profileImage: string;
  onViewProfile?: () => void;
  className?: string;
}

/**
 * Molecule: SimilarProfileCard
 * Card component for displaying similar profile recommendations
 * Used in the sidebar "Similar Profiles" section
 */
export const SimilarProfileCard: React.FC<SimilarProfileCardProps> = ({
  name,
  description,
  rating,
  profileImage,
  onViewProfile,
  className,
}) => {
  return (
    <div className={cn("flex gap-1 items-start", className)}>
      {/* Profile Avatar */}
      <ProfileAvatar
        src={profileImage}
        alt={name}
        size={44}
        className="flex-shrink-0"
      />

      {/* Content */}
      <div className="flex-1 min-w-0 space-y-1">
        {/* Name and Rating */}
        <div className="flex items-center justify-between gap-3">
          <h4 className="text-[13.2px] font-semibold text-foreground leading-tight truncate">
            {name}
          </h4>

          {/* Rating */}
          <div className="flex items-center gap-1 flex-shrink-0">
            <svg
              width="12"
              height="11"
              viewBox="0 0 12 11"
              fill="none"
              className="flex-shrink-0"
            >
              <path
                d="M6 0L7.34708 4.1459H11.7063L8.17963 6.7082L9.52671 10.8541L6 8.2918L2.47329 10.8541L3.82037 6.7082L0.293661 4.1459H4.65292L6 0Z"
                fill="#FFCC00"
              />
            </svg>
            <span className="text-[11.3px] text-foreground leading-none">
              {rating.toFixed(1)}
            </span>
          </div>
        </div>

        {/* Description */}
        <p className="text-[11.3px] text-nav-accent-dim leading-tight line-clamp-2 -tracking-[0.01em]">
          {description}
        </p>

        {/* Profile Button */}
        <CustomButton
          onClick={onViewProfile}
          className="mt-1 h-[21px] px-3 text-[13.2px] font-medium text-nav-accent-dim border-border border-[0.9px] rounded-[7.6px] -tracking-[0.01em]"
        >
          Profil
        </CustomButton>
      </div>
    </div>
  );
};
