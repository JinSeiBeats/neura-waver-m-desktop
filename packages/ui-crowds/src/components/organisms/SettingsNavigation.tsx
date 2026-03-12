import React from "react";
import { cn } from "../../lib/utils";
import {
  Settings,
  User,
  Bell,
  CreditCard,
  Shield,
  Lock,
  Sliders,
  AlertTriangle,
  Link as LinkIcon,
} from "lucide-react";

export interface SettingsNavItem {
  id: string;
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
  badge?: string | number;
  divider?: boolean;
  danger?: boolean;
}

export interface SettingsNavigationProps {
  /** Array of navigation sections */
  sections: SettingsNavItem[];
  /** Currently active section ID */
  activeSection?: string;
  /** Callback when section is clicked */
  onSectionClick?: (sectionId: string) => void;
  /** Optional className */
  className?: string;
}

/**
 * SettingsNavigation - Left sidebar navigation for settings
 *
 * Displays hierarchical list of settings sections with icons and badges
 *
 * @example
 * ```tsx
 * <SettingsNavigation
 *   sections={[
 *     { id: 'account', label: 'Account', icon: User },
 *     { id: 'notifications', label: 'Notifications', icon: Bell, badge: 3 }
 *   ]}
 *   activeSection="account"
 *   onSectionClick={(id) => console.log(id)}
 * />
 * ```
 */
export const SettingsNavigation: React.FC<SettingsNavigationProps> = ({
  sections,
  activeSection,
  onSectionClick,
  className,
}) => {
  return (
    <nav className={cn("p-6 space-y-2", className)}>
      {sections.map((section, index) => {
        const Icon = section.icon || Settings;
        const isActive = activeSection === section.id;
        const isDanger = section.danger;

        // Render only divider for divider items
        if (section.divider) {
          return <div key={section.id} className="h-px bg-accent-dim my-4" />;
        }

        return (
          <button
            key={section.id}
            onClick={() => onSectionClick?.(section.id)}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-3 rounded-lg text-base font-medium transition-colors",
              "hover:bg-muted",
              isActive && !isDanger && "bg-primary text-primary-foreground",
              !isActive && !isDanger && "text-foreground",
              isDanger &&
                !isActive &&
                "text-destructive hover:bg-destructive/10",
              isDanger && isActive && "bg-destructive/10 text-destructive",
            )}
            aria-current={isActive ? "page" : undefined}
          >
            <Icon
              className={cn("h-5 w-5 shrink-0", isDanger && "text-destructive")}
            />
            <span className="flex-1 text-left">{section.label}</span>
            {section.badge && (
              <span
                className={cn(
                  "px-2 py-0.5 text-xs font-semibold rounded-full",
                  isDanger
                    ? "bg-destructive/20 text-destructive"
                    : "bg-primary/10 text-primary",
                )}
              >
                {section.badge}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );
};

// Preset icon exports for convenience
export const SettingsIcons = {
  Account: User,
  ConnectedAccounts: LinkIcon,
  Notifications: Bell,
  Payment: CreditCard,
  Privacy: Shield,
  Security: Lock,
  Preferences: Sliders,
  DangerZone: AlertTriangle,
};
