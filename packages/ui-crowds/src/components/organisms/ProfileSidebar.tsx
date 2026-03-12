import React from "react";
import { cn } from "@/lib/utils";
import { ProfileAvatar } from "../atoms";
import { SimilarProfilesSection } from "./SimilarProfilesSection";

/**
 * Profile data for top profiles and similar profiles sections
 */
export interface ProfileData {
  id: string;
  name: string;
  description: string;
  rating: number;
  profileImage: string;
}

/**
 * Network profile data for the network showcase
 */
export interface NetworkProfile {
  id: string;
  profileImage: string;
}

/**
 * Testimonial data for the sidebar
 */
export interface TestimonialData {
  quote: string;
  author: string;
}

/**
 * Props for ProfileSidebar
 */
export interface ProfileSidebarProps {
  similarProfiles?: ProfileData[];
  topProfiles?: ProfileData[];
  networkProfiles?: NetworkProfile[];
  testimonial?: TestimonialData;
  onViewProfile?: (profileId: string) => void;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Organism: ProfileSidebar
 * Right sidebar for profile page with fixed width of 262px as per Figma design
 */
export const ProfileSidebar: React.FC<ProfileSidebarProps> = ({
  similarProfiles,
  topProfiles,
  networkProfiles,
  testimonial,
  onViewProfile,
  className,
  style,
}) => {
  return (
    <div
      className={cn("w-full max-w-[252px] space-y-[18px]", className)}
      style={style}
    >
      {/* Top Branded Section - Clips */}
      <div className="relative w-[250px] h-[243px] rounded-[9.35px] overflow-hidden">
        {/* Background image with progressive blur */}
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: 'url("/api/placeholder/250/243")',
            backdropFilter: "blur(3.12px)",
          }}
        />

        {/* Overlay content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-white">
          {/* Clips logo/icon */}
          <div className="w-[97px] h-[20px] mb-2 flex items-center justify-center bg-white/10 rounded backdrop-blur-sm shadow-lg">
            <div className="flex items-center gap-2">
              {/* Video icons */}
              <div className="flex gap-1">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div
                    key={i}
                    className="w-3 h-3 bg-white rounded-sm opacity-80"
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Clips text */}
          <h2 className="text-[14.4px] font-semibold leading-none tracking-[-2%] mb-2 text-shadow">
            Clips
          </h2>

          {/* Tagline */}
          <p className="text-[20px] font-bold leading-[1.2] tracking-[-2%] text-accent-special text-shadow font-caveat">
            Reel it, feel it
          </p>

          {/* Play button */}
          <div className="mt-6 w-20 h-[77px] bg-white/10 rounded-[7.37px] backdrop-blur-sm flex items-center justify-center shadow-lg">
            <div className="w-0 h-0 border-l-[12px] border-l-white border-y-[8px] border-y-transparent ml-1" />
          </div>
        </div>
      </div>

      {/* Similar Profiles Section */}
      {similarProfiles && similarProfiles.length > 0 && (
        <SimilarProfilesSection
          profiles={similarProfiles.map((p) => ({
            id: p.id,
            name: p.name,
            description: p.description,
            rating: p.rating,
            profileImage: p.profileImage,
          }))}
          onViewProfile={onViewProfile}
        />
      )}

      {/* Top Profile Section */}
      {topProfiles && topProfiles.length > 0 && (
        <div
          className="w-[205px] gradient-fresh rounded-[14.3px] border p-5 pl-[25px] space-y-4"
          style={{
            borderColor: "hsl(var(--nav-accent) / 0.35)",
            boxShadow: "0 0 16px hsl(var(--nav-accent) / 0.15)",
          }}
        >
          <div className="space-y-1">
            <h3 className="text-[14px] font-semibold text-foreground leading-[1.1] tracking-normal">
              Top Profile
            </h3>
          </div>

          <div className="space-y-4">
            {topProfiles.slice(0, 3).map((profile, index) => (
              <div key={profile.id} className="space-y-2">
                <div className="flex gap-1 items-start">
                  <ProfileAvatar
                    src={profile.profileImage}
                    alt={profile.name}
                    size={44}
                    className="flex-shrink-0"
                  />

                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center justify-between gap-3">
                      <h4 className="text-[13.2px] font-semibold text-foreground leading-tight truncate">
                        {profile.name}
                      </h4>
                      <div className="flex items-center gap-1 flex-shrink-0">
                        <svg
                          width="12"
                          height="11"
                          viewBox="0 0 12 11"
                          fill="none"
                        >
                          <path
                            d="M6 0L7.34708 4.1459H11.7063L8.17963 6.7082L9.52671 10.8541L6 8.2918L2.47329 10.8541L3.82037 6.7082L0.293661 4.1459H4.65292L6 0Z"
                            fill="#FFCC00"
                          />
                        </svg>
                        <span className="text-[11.3px] text-foreground leading-none">
                          {profile.rating.toFixed(1)}
                        </span>
                      </div>
                    </div>

                    <p className="text-[11.3px] text-nav-accent-dim leading-tight line-clamp-2 -tracking-[0.01em]">
                      {profile.description}
                    </p>

                    <button
                      onClick={() => onViewProfile?.(profile.id)}
                      className="mt-1 h-[21px] px-3 text-[13.2px] font-medium text-nav-accent-dim border-border border-[0.9px] rounded-[7.6px] -tracking-[0.01em] bg-transparent hover:bg-accent"
                    >
                      Profil
                    </button>
                  </div>
                </div>

                {index < topProfiles.length - 1 && (
                  <div className="w-[204.5px] h-[0.12px] bg-border" />
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Network Showcase */}
      {networkProfiles && networkProfiles.length > 0 && (
        <div className="w-[250px] h-[251px] relative bg-card rounded-[14.3px] border border-border overflow-hidden">
          <div className="absolute inset-0 bg-[#FF52A5] rounded-[14.3px]" />

          {/* Profile images scattered */}
          <div className="absolute inset-0 p-4">
            {networkProfiles.slice(0, 12).map((profile) => {
              return (
                <ProfileAvatar
                  src={profile.profileImage}
                  alt="Network profile"
                  size={44}
                  className="absolute"
                />
              );
            })}
          </div>

          {/* Title */}
          <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2">
            <h3 className="text-[20.4px] font-medium leading-[1.1] tracking-[-2%] text-foreground text-center">
              Grooooooooßes
              <br />
              Netzwerk
            </h3>
          </div>

          {/* Divider line */}
          <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 w-[150px] h-[0.98px] bg-border" />
        </div>
      )}

      {/* Testimonial Section */}
      {testimonial && (
        <div className="w-[250px] h-[121px] bg-[#FFADD7] rounded-[14.3px] p-[14.5px] flex flex-col justify-center">
          <p className="text-[12.3px] font-semibold leading-[1.2] tracking-[-2%] text-foreground mb-4">
            "{testimonial.quote}"
          </p>
          <p className="text-[12px] font-bold leading-[1.2] tracking-[-2%] text-foreground text-right font-caveat">
            {testimonial.author}
          </p>
        </div>
      )}

      {/* Bottom Branded Section */}
      <div className="w-[250px] h-[251px] relative bg-[#FFADD7] rounded-[14.3px] overflow-hidden">
        {/* Background image */}
        <div
          className="absolute right-0 top-0 w-[118px] h-full bg-cover bg-center rounded-r-[8.17px]"
          style={{
            backgroundImage: 'url("/api/placeholder/118/232")',
          }}
        />

        {/* Content */}
        <div className="absolute left-[14px] top-[20px]">
          <h3 className="text-[18.4px] font-semibold leading-[1.3] tracking-[-2%] text-foreground">
            Deine Idee,
            <br />
            Deine Story
          </h3>
        </div>

        {/* Play button icon */}
        <div className="absolute bottom-8 left-[44px] w-[90px] h-[85px] bg-[#F05161] rounded-[10px] flex items-center justify-center">
          <svg width="30" height="30" viewBox="0 0 30 30" fill="none">
            <path d="M8 6.5L22 15L8 23.5V6.5Z" fill="white" />
          </svg>
        </div>
      </div>
    </div>
  );
};
