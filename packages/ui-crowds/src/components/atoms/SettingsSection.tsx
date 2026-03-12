import React from "react";
import { cn } from "../../lib/utils";

export interface SettingsSectionProps {
  /** Section title */
  title?: string;
  /** Section description */
  description?: string;
  /** Section content */
  children: React.ReactNode;
  /** Optional className */
  className?: string;
  /** Show border separator */
  withBorder?: boolean;
}

/**
 * SettingsSection - Wrapper component for settings groups
 *
 * Provides consistent spacing and optional title/description for settings sections
 *
 * @example
 * ```tsx
 * <SettingsSection
 *   title="Email Settings"
 *   description="Manage your email preferences"
 *   withBorder
 * >
 *   <EmailInput />
 * </SettingsSection>
 * ```
 */
export const SettingsSection: React.FC<SettingsSectionProps> = ({
  title,
  description,
  children,
  className,
  withBorder = false,
}) => {
  return (
    <div
      className={cn(
        "space-y-6",
        withBorder && "pb-10 border-b border-border",
        !withBorder && "pb-8",
        className,
      )}
    >
      {(title || description) && (
        <div className="space-y-3">
          {title && (
            <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
          )}
          {description && (
            <p className="text-base text-nav-accent-dim leading-relaxed">
              {description}
            </p>
          )}
        </div>
      )}
      <div className="space-y-6">{children}</div>
    </div>
  );
};

export interface SettingsItemProps {
  /** Item label */
  label: string;
  /** Optional description */
  description?: string;
  /** Control element (Switch, Button, Input, etc.) */
  control: React.ReactNode;
  /** Optional className */
  className?: string;
  /** Layout direction */
  direction?: "horizontal" | "vertical";
}

/**
 * SettingsItem - Individual setting row with label and control
 *
 * @example
 * ```tsx
 * <SettingsItem
 *   label="Email Notifications"
 *   description="Receive notifications via email"
 *   control={<Switch />}
 * />
 * ```
 */
export const SettingsItem: React.FC<SettingsItemProps> = ({
  label,
  description,
  control,
  className,
  direction = "horizontal",
}) => {
  if (direction === "vertical") {
    return (
      <div className={cn("space-y-4", className)}>
        <div className="space-y-2">
          <label className="text-lg font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
            {label}
          </label>
          {description && (
            <p className="text-base text-nav-accent-dim leading-relaxed">
              {description}
            </p>
          )}
        </div>
        <div>{control}</div>
      </div>
    );
  }

  return (
    <div
      className={cn("flex items-center justify-between gap-6 py-2", className)}
    >
      <div className="flex-1 space-y-2">
        <label className="text-lg font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
          {label}
        </label>
        {description && (
          <p className="text-base text-nav-accent-dim leading-relaxed">
            {description}
          </p>
        )}
      </div>
      <div className="shrink-0">{control}</div>
    </div>
  );
};
