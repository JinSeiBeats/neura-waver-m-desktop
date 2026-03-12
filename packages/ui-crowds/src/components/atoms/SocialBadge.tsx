import React from "react";
import { cn } from "../../lib/utils";

/**
 * Props for SocialBadge
 * @param platform - Platform name/text to display
 * @param icon - Optional icon element
 * @param className - Custom class for styling
 * @param style - Custom inline styles
 */
export interface SocialBadgeProps {
  platform: string;
  icon?: React.ReactElement;
  className?: string;
  style?: React.CSSProperties;
  key?: string;
}

/**
 * Atom: SocialBadge
 * A badge component for social media platforms with optional icon and hover effects.
 * Includes backdrop blur and hover animations as per Figma design.
 */
export const SocialBadge: React.FC<SocialBadgeProps> = ({
  platform,
  icon,
  className,
  style,
  key,
}) => {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-2 px-3 py-1.5 rounded-full",
        "bg-white/10 backdrop-blur-sm border border-white/20",
        "text-sm font-medium text-white",
        "transition-all duration-300 ease-in-out",
        "hover:bg-white/20 hover:border-white/30 hover:scale-105",
        "cursor-default select-none",
        className,
      )}
      style={style}
    >
      {icon && <span className="w-4 h-4 flex-shrink-0">{icon}</span>}
      <span className="whitespace-nowrap">{platform}</span>
    </div>
  );
};
