import React from "react";
import { ExternalLink } from "lucide-react";
import { cn } from "../..";

// Accept any icon component (Lucide, react-icons, etc.)
export type IconComponent = React.ComponentType<{ className?: string }>

export interface SocialHandleProps {
  platform: string;
  handle: string;
  url?: string;
  icon?: IconComponent;
  verified?: boolean;
  followerCount?: number;
  className?: string;
}

/**
 * Atom: SocialHandle
 * Displays a social media handle with optional follower count and verification
 */
export const SocialHandle: React.FC<SocialHandleProps> = ({
  platform,
  handle,
  url,
  icon: Icon,
  verified = false,
  followerCount,
  className,
}) => {
  const content = (
    <div
      className={cn(
        "flex items-center gap-2 text-sm",
        url
          ? "text-primary hover:text-primary/80 cursor-pointer"
          : "text-foreground",
        className,
      )}
    >
      {Icon && <Icon className="w-4 h-4" />}
      <span className="font-medium">@{handle}</span>
      {verified && (
        <div className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
          <span className="text-white text-xs">✓</span>
        </div>
      )}
      {followerCount && (
        <span className="text-nav-accent-dim text-xs">
          ({followerCount.toLocaleString()})
        </span>
      )}
      {url && <ExternalLink className="w-3 h-3 opacity-70" />}
    </div>
  );

  return url ? (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-block"
    >
      {content}
    </a>
  ) : (
    content
  );
};
