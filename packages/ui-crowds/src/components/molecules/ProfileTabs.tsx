import React from "react";
import { cn } from "@/lib/utils";

export type ProfileTabValue = "main" | "socials";

export interface ProfileTabsProps {
  activeTab: ProfileTabValue;
  onTabChange: (tab: ProfileTabValue) => void;
  className?: string;
}

/**
 * Molecule: ProfileTabs
 * Tab navigation for switching between main profile view and social media section
 */
export const ProfileTabs: React.FC<ProfileTabsProps> = ({
  activeTab,
  onTabChange,
  className,
}) => {
  return (
    <div
      className={cn(
        "flex w-full border-b border-border bg-card/50 backdrop-blur-sm",
        className,
      )}
    >
      <button
        onClick={() => onTabChange("main")}
        className={cn(
          "flex-1 px-6 py-3 text-sm font-medium transition-colors relative",
          activeTab === "main"
            ? "text-foreground"
            : "text-nav-accent-dim hover:text-primary",
        )}
      >
        Profile
        {activeTab === "main" && (
          <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
        )}
      </button>
      <button
        onClick={() => onTabChange("socials")}
        className={cn(
          "flex-1 px-6 py-3 text-sm font-medium transition-colors relative",
          activeTab === "socials"
            ? "text-foreground"
            : "text-nav-accent-dim hover:text-primary",
        )}
      >
        Socials
        {activeTab === "socials" && (
          <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
        )}
      </button>
    </div>
  );
};
