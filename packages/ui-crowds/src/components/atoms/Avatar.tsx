import React from "react";
import { cn } from "../../lib/utils";

export interface AvatarProps {
  src: string | null;
  alt?: string;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  className?: string;
}

const AVATAR_OPTIONS = [
  "😀",
  "😎",
  "🤓",
  "😊",
  "🥳",
  "🤩",
  "😇",
  "🙂",
  "🐶",
  "🐱",
  "🐼",
  "🐨",
  "🦊",
  "🐯",
  "🦁",
  "🐸",
  "🚀",
  "⚡",
  "🔥",
  "⭐",
  "💎",
  "🎯",
  "🎨",
  "🎮",
  "💼",
  "👔",
  "🎓",
  "👑",
  "🏆",
  "🎪",
  "🎭",
  "🎸",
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
      {isEmoji ? src : "😀"}
    </div>
  );
}

export { AVATAR_OPTIONS };
export default Avatar;
