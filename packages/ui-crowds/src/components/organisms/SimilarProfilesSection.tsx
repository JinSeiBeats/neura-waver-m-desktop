import React from "react";
import { cn } from "@/lib/utils";
import { SimilarProfileCard } from "../molecules";

/**
 * Data interface for a similar profile
 */
export interface SimilarProfile {
  id: string;
  name: string;
  description: string;
  rating: number;
  profileImage: string;
}

/**
 * Props for SimilarProfilesSection organism component
 */
export interface SimilarProfilesSectionProps {
  profiles: SimilarProfile[];
  onViewProfile?: (profileId: string) => void;
  className?: string;
}

/**
 * Organism: SimilarProfilesSection
 * Section component for displaying similar profile recommendations
 * Used in the ProfileSidebar to show similar creators
 */
export const SimilarProfilesSection: React.FC<SimilarProfilesSectionProps> = ({
  profiles,
  onViewProfile,
  className,
}) => {
  if (!profiles || profiles.length === 0) {
    return null;
  }

  return (
    <div
      className={cn(
        "w-[205px] gradient-calm rounded-[14.3px] border p-5 pl-[25px] space-y-4",
        className,
      )}
      style={{
        borderColor: "hsl(var(--nav-accent) / 0.4)",
        boxShadow: "0 0 16px hsl(var(--nav-accent) / 0.15)",
      }}
    >
      {/* Title */}
      <div className="space-y-1">
        <h3 className="text-[14px] font-semibold text-foreground leading-[1.1] tracking-normal">
          Ähnliche Profile für Sie...
        </h3>
      </div>

      {/* Profile Cards */}
      <div className="space-y-4">
        {profiles.map((profile, index) => (
          <div key={profile.id} className="space-y-2">
            <SimilarProfileCard
              name={profile.name}
              description={profile.description}
              rating={profile.rating}
              profileImage={profile.profileImage}
              onViewProfile={() => onViewProfile?.(profile.id)}
            />

            {/* Divider line - shown for all except the last item */}
            {index < profiles.length - 1 && (
              <div className="w-[204.5px] h-[0.12px] bg-border" />
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
