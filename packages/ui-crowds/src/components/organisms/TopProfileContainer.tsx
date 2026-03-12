"use client";

import React from "react";
import { Star, ArrowRight } from "lucide-react";

interface TopProfileContainerProps {
  topProfiles: TopProfile[];
  onProfileClick: (profileId: string) => void;
  className?: string;
}

interface TopProfile {
  id: string;
  name: string;
  image: string | null;
  rating: number;
  speciality: string;
  isVerified?: boolean;
}

// Safe rendering utility to prevent React Error #130
const safeString = (value: any): string => {
  if (value === null || value === undefined) return "";
  if (typeof value === "string") return value;
  if (typeof value === "number") return String(value);
  if (typeof value === "object" && "value" in value) {
    return safeString(value.value);
  }
  console.warn(
    "⚠️ TopProfileContainer: Non-primitive value detected:",
    typeof value,
    value,
  );
  return "";
};

const safeNumber = (value: any): number => {
  if (typeof value === "number") return value;
  if (typeof value === "object" && value !== null && "value" in value) {
    return safeNumber(value.value);
  }
  if (typeof value === "string") {
    const parsed = parseFloat(value);
    return isNaN(parsed) ? 0 : parsed;
  }
  return 0;
};

const TopProfileCard: React.FC<{
  profile: TopProfile;
  onClick: () => void;
}> = ({ profile, onClick }) => (
  <div
    className="group flex items-center gap-3 p-3 rounded-lg hover:bg-accent cursor-pointer card-interactive"
    onClick={onClick}
  >
    <div className="relative w-12 h-12 flex-shrink-0 img-glow-card rounded-xl overflow-hidden">
      <img
        src={safeString(profile.image) || "/images/placeholder-avatar.png"}
        alt={safeString(profile.name) || "Profile"}
        className="w-full h-full object-cover"
      />
      {profile.isVerified && (
        <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
          <Star className="w-2 h-2 text-white fill-white" />
        </div>
      )}
    </div>

    <div className="flex-1 min-w-0">
      <h4 className="font-medium text-foreground truncate">
        {safeString(profile.name) || "Unknown"}
      </h4>
      <p className="text-xs text-nav-accent-dim truncate">
        {safeString(profile.speciality) || "Creator"}
      </p>
      <div className="flex items-center gap-1 mt-1">
        <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
        <span className="text-xs text-nav-accent-dim">
          {safeNumber(profile.rating).toFixed(1)}
        </span>
      </div>
    </div>

    <button className="text-primary hover:text-primary/90 transition-colors">
      <ArrowRight className="w-4 h-4" />
    </button>
  </div>
);

export const TopProfileContainer: React.FC<TopProfileContainerProps> = ({
  topProfiles,
  onProfileClick,
  className,
}) => {
  // Default data for demonstration
  const defaultTopProfiles: TopProfile[] = [
    {
      id: "1",
      name: "Steven Lorida",
      image:
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop",
      rating: 4.9,
      speciality: "Social Media Influencer | Marketing Expert",
      isVerified: true,
    },
    {
      id: "2",
      name: "Tyreese Cloud",
      image:
        "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop",
      rating: 4.8,
      speciality: "Social Media Influencer | Marketing Expert",
      isVerified: true,
    },
    {
      id: "3",
      name: "Elsa Ungali",
      image:
        "https://images.unsplash.com/photo-1494790108755-2616c527cb8e?w=100&h=100&fit=crop",
      rating: 4.6,
      speciality: "Social Media Influencer | Marketing Expert",
      isVerified: false,
    },
  ];

  const displayTopProfiles =
    topProfiles.length > 0 ? topProfiles : defaultTopProfiles;

  return (
    <div
      className={`bg-card rounded-lg border glow-primary ${className}`}
      style={{ borderColor: "var(--color-primary)" }}
    >
      <div className="p-4">
        <h3 className="text-lg font-semibold text-foreground mb-4">
          Top Profile
        </h3>
        <div className="space-y-2">
          {displayTopProfiles.map((profile) => (
            <TopProfileCard
              key={profile.id}
              profile={profile}
              onClick={() => onProfileClick(profile.id)}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export type { TopProfile };
