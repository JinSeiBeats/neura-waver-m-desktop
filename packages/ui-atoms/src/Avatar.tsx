import React from "react";
import { cn } from "./utils";

export interface AvatarProps {
  src: string | null;
  alt?: string;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  className?: string;
}

const AVATAR_OPTIONS = [
  "\u{1F600}",
  "\u{1F60E}",
  "\u{1F913}",
  "\u{1F60A}",
  "\u{1F973}",
  "\u{1F929}",
  "\u{1F607}",
  "\u{1F642}",
  "\u{1F436}",
  "\u{1F431}",
  "\u{1F43C}",
  "\u{1F428}",
  "\u{1F98A}",
  "\u{1F42F}",
  "\u{1F981}",
  "\u{1F438}",
  "\u{1F680}",
  "\u26A1",
  "\u{1F525}",
  "\u2B50",
  "\u{1F48E}",
  "\u{1F3AF}",
  "\u{1F3A8}",
  "\u{1F3AE}",
  "\u{1F4BC}",
  "\u{1F454}",
  "\u{1F393}",
  "\u{1F451}",
  "\u{1F3C6}",
  "\u{1F3AA}",
  "\u{1F3AD}",
  "\u{1F3B8}",
];

const sizeClasses = {
  xs: "w-6 h-6 text-xs",
  sm: "w-8 h-8 text-lg",
  md: "w-10 h-10 text-xl",
  lg: "w-12 h-12 text-2xl",
  xl: "w-16 h-16 text-3xl",
};

export function Avatar({
  src,
  alt = "Avatar",
  size = "md",
  className = "",
}: AvatarProps) {
  const isEmoji = src && AVATAR_OPTIONS.includes(src);
  const isImage = src && !isEmoji;

  if (isImage) {
    return (
      <div
        className={cn(
          sizeClasses[size],
          "rounded-full overflow-hidden shadow-md flex-shrink-0",
          className,
        )}
      >
        <img src={src} alt={alt} className="w-full h-full object-cover" />
      </div>
    );
  }

  return (
    <div
      className={cn(
        sizeClasses[size],
        "rounded-full bg-gradient-to-r from-pink-500 to-blue-500 flex items-center justify-center shadow-md",
        className,
      )}
    >
      {isEmoji ? src : "\u{1F600}"}
    </div>
  );
}

export { AVATAR_OPTIONS };
export default Avatar;
