import React from "react";
import { Container, Label, Logo } from "../atoms/";
import { NavigationMenu, NavigationMenuItem, NavActions } from "../molecules/";
import { cn } from "../..";

export interface HeaderProps {
  title?: string;
  navigationItems?: NavigationMenuItem[];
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
}

export const Header: React.FC<HeaderProps> = ({
  title = "Crowds",
  navigationItems = [],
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
}) => {
  return (
    <Container
      as="header"
      className={cn(
        "w-full bg-green-500 text-foreground font-size-xl border-b border-border",
        className,
      )}
    >
      <Container
        className="w-full h-full grid items-center"
        style={{ gridTemplateColumns: "1fr 3fr 1fr" }}
      >
        {/* Left section - Logo */}
        <Container className="flex justify-center">
          <Logo width={140} height={29} />
        </Container>

        {/* Center section - Navigation */}
        <Container className="flex justify-center">
          <NavigationMenu items={navigationItems} />
        </Container>

        {/* Right section - Actions */}
        <Container className="flex justify-center">
          <NavActions
            onHeartClick={onHeartClick}
            onBellClick={onBellClick}
            onEmailClick={onEmailClick}
            onProfileClick={onProfileClick}
            profileSrc={profileSrc}
            profileAlt={profileAlt}
            profileComponent={profileComponent}
            onThemeToggle={onThemeToggle}
            isDarkMode={isDarkMode}
            notificationCount={notificationCount}
          />
        </Container>
      </Container>
    </Container>
  );
};
