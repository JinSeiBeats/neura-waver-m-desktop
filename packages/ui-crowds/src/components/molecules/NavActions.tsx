import React from "react";
import { IconButton, ProfileAvatar, Container, ThemeToggle } from "../atoms/";
import { cn } from "../..";
import { Heart, Mail, Bell } from "lucide-react";

export interface NavActionsProps {
  onHeartClick?: () => void;
  onBellClick?: () => void;
  onEmailClick?: () => void;
  onProfileClick?: () => void;
  profileSrc?: string;
  profileAlt?: string;
  profileComponent?: React.ReactNode;
  onThemeToggle?: (theme: "light" | "dark" | "system") => void;
  isDarkMode?: boolean;
  notificationCount?: number;
  className?: string;
  isHeartSelected?: boolean;
  isBellSelected?: boolean;
  isEmailSelected?: boolean;
}

export const NavActions: React.FC<NavActionsProps> = ({
  onHeartClick,
  onBellClick,
  onEmailClick,
  onProfileClick,
  profileSrc,
  profileAlt,
  profileComponent,
  onThemeToggle,
  isDarkMode,
  notificationCount = 0,
  className,
  isHeartSelected = false,
  isBellSelected = false,
  isEmailSelected = false,
}) => {
  return (
    <Container className={cn("flex items-center justify-end gap-6", className)}>
      <IconButton
        icon={<Heart size={20} />}
        onClick={onHeartClick || (() => {})}
        ariaLabel="Favorites"
        isSelected={isHeartSelected}
      />
      <div className="relative">
        <IconButton
          icon={<Bell size={20} />}
          onClick={onBellClick || (() => {})}
          ariaLabel="Notifications"
          isSelected={isBellSelected}
        />
        {notificationCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
            {notificationCount > 9 ? "9+" : notificationCount}
          </span>
        )}
      </div>
      <IconButton
        icon={<Mail size={20} />}
        onClick={onEmailClick || (() => {})}
        ariaLabel="Messages"
        isSelected={isEmailSelected}
      />
      <ThemeToggle isDark={isDarkMode} onToggle={onThemeToggle} />
      {profileComponent || (
        <ProfileAvatar
          src={profileSrc}
          alt={profileAlt}
          onClick={onProfileClick}
        />
      )}
    </Container>
  );
};
