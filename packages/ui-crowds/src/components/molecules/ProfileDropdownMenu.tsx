import React, { useState, useRef, useEffect } from "react";
import { Container, CustomButton, Image, Separator } from "../atoms/";
import { cn } from "../..";
import { User, Settings, Shield, LogOut } from "lucide-react";

export interface ProfileDropdownUser {
  name?: string | null;
  email?: string | null;
  avatar_url?: string | null;
  image?: string | null;
  role?: string;
}

export interface ProfileDropdownMenuProps {
  user: ProfileDropdownUser;
  onSignOut: () => Promise<void>;
  onRefetchUser?: () => void;
  onNavigate?: (href: string) => void;
  className?: string;
}

export const ProfileDropdownMenu: React.FC<ProfileDropdownMenuProps> = ({
  user,
  onSignOut,
  onRefetchUser,
  onNavigate,
  className,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const isAdmin = user?.role === "ADMIN";

  const getInitials = () => {
    return (
      user.name
        ?.split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase() ||
      user.email?.[0]?.toUpperCase() ||
      "U"
    );
  };

  const handleToggle = () => {
    const newIsOpen = !isOpen;
    setIsOpen(newIsOpen);
    if (newIsOpen && onRefetchUser) {
      onRefetchUser();
    }
  };

  const handleNavigate = (href: string) => {
    if (onNavigate) {
      onNavigate(href);
    }
    setIsOpen(false);
  };

  const handleSignOut = async () => {
    await onSignOut();
    setIsOpen(false);
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  return (
    <Container className={cn("relative", className)} ref={dropdownRef}>
      <CustomButton
        variant="unstyled"
        size="none"
        className={cn(
          "rounded-xl outline-none transition-colors duration-200",
          "hover:bg-accent focus:outline-none focus:ring-0 focus:ring-ring",
          "inline-flex items-center justify-center",
        )}
        style={{ width: 48, height: 48 }}
        onClick={handleToggle}
      >
        <Container
          className="rounded-xl overflow-hidden img-glow-interactive"
          style={{ width: 40, height: 40 }}
        >
          {user.avatar_url || user.image ? (
            <Image
              src={user.avatar_url || user.image || ""}
              alt={user.name || "Profile"}
              className="w-full h-full object-cover"
            />
          ) : (
            <Container className="w-full h-full bg-muted flex items-center justify-center">
              <Container
                as={"span"}
                className="font-medium text-nav-accent-dim text-sm"
              >
                {getInitials()}
              </Container>
            </Container>
          )}
        </Container>
      </CustomButton>

      {isOpen && (
        <Container
          className="absolute right-0 top-full mt-2 w-56 bg-card rounded-2xl shadow-lg border py-1 z-50"
          style={{ borderColor: "var(--color-primary)" }}
        >
          {/* User info section */}
          <Container className="flex items-center justify-start gap-2 p-md">
            <Container className="flex flex-col space-y-1">
              <Container
                as={"p"}
                className="text-sm font-medium leading-none text-foreground"
              >
                {user.name || "User"}
              </Container>
              <Container
                as={"p"}
                className="text-xs leading-none text-nav-accent-dim"
              >
                {user.email}
              </Container>
            </Container>
          </Container>

          <Separator
            className="border-t border-accent-dim my-1"
            orientation="horizontal"
          />

          {/* Profile menu item */}
          <CustomButton
            variant="unstyled"
            size="none"
            className="w-full flex items-center px-4 py-3 text-sm text-foreground hover:bg-accent cursor-pointer"
            onClick={() => handleNavigate("/profile")}
          >
            <User className="mr-2 h-4 w-4" />
            <span>Profile</span>
          </CustomButton>

          {/* Settings menu item */}
          <CustomButton
            variant="unstyled"
            size="none"
            className="w-full flex items-center px-4 py-3 text-sm text-foreground hover:bg-accent cursor-pointer"
            onClick={() => handleNavigate("/settings")}
          >
            <Settings className="mr-2 h-4 w-4" />
            <span>Settings</span>
          </CustomButton>

          {/* Admin Panel - Conditional */}
          {isAdmin && (
            <CustomButton
              variant="unstyled"
              size="none"
              className="w-full flex items-center px-4 py-3 text-sm text-orange-500 hover:bg-accent cursor-pointer"
              onClick={() => handleNavigate("/admin/dashboard")}
            >
              <Shield className="mr-2 h-4 w-4 " />
              <span>Admin Panel</span>
            </CustomButton>
          )}

          <Separator
            className="border-t border-accent-dim my-1"
            orientation="horizontal"
          />

          {/* Sign out */}
          <CustomButton
            variant="unstyled"
            size="none"
            className="w-full flex items-center px-4 py-3 text-sm text-red-500 hover:bg-accent cursor-pointer"
            onClick={handleSignOut}
          >
            <LogOut className="mr-2 h-4 w-4" />
            <span>Log out</span>
          </CustomButton>
        </Container>
      )}
    </Container>
  );
};
