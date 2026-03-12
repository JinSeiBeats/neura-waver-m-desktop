import React from "react";
import { cn } from "./utils";

export interface ProfileAvatarProps {
  src?: string;
  alt?: string;
  size?: number;
  className?: string;
  onClick?: () => void;
}

export const ProfileAvatar: React.FC<ProfileAvatarProps> = ({
  src,
  alt = "Profile",
  size = 40,
  className,
  onClick,
}) => {
  return (
    <div
      className={cn(
        "overflow-hidden cursor-pointer img-glow-interactive rounded-xl",
        "transition-all duration-200 ease-out hover:scale-105 active:scale-95",
        // Default to rounded-xl (squared with rounded corners) for streamlined design
        !className?.includes("rounded") && "rounded-xl",
        className,
      )}
      style={{ width: size, height: size }}
      onClick={onClick}
    >
      {src ? (
        <img src={src} alt={alt} className="w-full h-full object-cover" />
      ) : (
        <div className="w-full h-full bg-muted flex items-center justify-center">
          <span className="text-xs font-medium text-nav-accent-dim">
            {alt.charAt(0).toUpperCase()}
          </span>
        </div>
      )}
    </div>
  );
};
