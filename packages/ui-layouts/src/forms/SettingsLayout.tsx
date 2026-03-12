/**
 * Settings Layout Component
 *
 * Settings/preferences layout with sectioned navigation.
 *
 * @module packages/ui-layouts/forms/SettingsLayout
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';
import type { SettingsLayoutProps, SettingsSection } from '../types';

const settingsLayoutVariants = cva('w-full', {
  variants: {
    variant: {
      default: '',
      card: '[&_.settings-content]:rounded-xl [&_.settings-content]:border [&_.settings-content]:bg-card [&_.settings-content]:shadow-sm',
      minimal: '',
    },
    navPosition: {
      left: '',
      top: '',
    },
  },
  defaultVariants: {
    variant: 'default',
    navPosition: 'left',
  },
});

export interface ExtendedSettingsLayoutProps
  extends SettingsLayoutProps,
    VariantProps<typeof settingsLayoutVariants> {
  /** Navigation width */
  navWidth?: 'sm' | 'md' | 'lg';
  /** Save changes button */
  saveButton?: React.ReactNode;
  /** Discard changes button */
  discardButton?: React.ReactNode;
  /** Whether settings have unsaved changes */
  hasChanges?: boolean;
  /** Sticky navigation */
  stickyNav?: boolean;
}

/**
 * Settings Nav Item Component
 */
const SettingsNavItem: React.FC<{
  section: SettingsSection;
  isActive: boolean;
  onClick: () => void;
}> = ({ section, isActive, onClick }) => {
  return (
    <button
      onClick={onClick}
      className={cn(
        'w-full flex items-center gap-3 px-3 py-2 text-sm rounded-md transition-colors text-left',
        isActive
          ? 'bg-primary text-primary-foreground font-medium'
          : 'text-muted-foreground hover:bg-muted hover:text-foreground'
      )}
    >
      {section.icon && <span className="shrink-0">{section.icon}</span>}
      <span>{section.title}</span>
    </button>
  );
};

/**
 * Settings Section Component
 */
const SettingsSectionContent: React.FC<{
  section: SettingsSection;
  className?: string;
}> = ({ section, className }) => {
  return (
    <div className={cn('settings-section', className)}>
      <div className="mb-6">
        <h2 className="text-xl font-semibold">{section.title}</h2>
        {section.description && (
          <p className="text-sm text-muted-foreground mt-1">
            {section.description}
          </p>
        )}
      </div>
      <div>{section.content}</div>
    </div>
  );
};

/**
 * Settings Layout Component
 *
 * @example
 * ```tsx
 * <SettingsLayout
 *   title="Settings"
 *   sections={[
 *     {
 *       id: 'profile',
 *       title: 'Profile',
 *       icon: <UserIcon />,
 *       content: <ProfileSettings />
 *     },
 *     {
 *       id: 'notifications',
 *       title: 'Notifications',
 *       icon: <BellIcon />,
 *       content: <NotificationSettings />
 *     },
 *     {
 *       id: 'security',
 *       title: 'Security',
 *       icon: <ShieldIcon />,
 *       content: <SecuritySettings />
 *     },
 *   ]}
 *   activeSection="profile"
 *   onSectionChange={setActiveSection}
 *   saveButton={<Button>Save Changes</Button>}
 *   hasChanges={true}
 * />
 * ```
 */
export const SettingsLayout = React.forwardRef<HTMLDivElement, ExtendedSettingsLayoutProps>(
  (
    {
      children,
      className,
      header,
      footer,
      title,
      description,
      actions,
      maxWidth = 'xl',
      sections,
      activeSection,
      onSectionChange,
      showNav = true,
      variant,
      navPosition = 'left',
      navWidth = 'md',
      saveButton,
      discardButton,
      hasChanges = false,
      stickyNav = true,
      ...props
    },
    ref
  ) => {
    const currentSectionId = activeSection || sections[0]?.id;
    const currentSection = sections.find((s) => s.id === currentSectionId);

    const maxWidthClasses = {
      sm: 'max-w-md',
      md: 'max-w-xl',
      lg: 'max-w-3xl',
      xl: 'max-w-5xl',
      full: 'max-w-full',
    };

    const navWidthClasses = {
      sm: 'w-40',
      md: 'w-48',
      lg: 'w-56',
    };

    return (
      <div
        ref={ref}
        className={cn(
          settingsLayoutVariants({ variant, navPosition }),
          maxWidthClasses[maxWidth],
          'mx-auto',
          className
        )}
        {...props}
      >
        {/* Page Header */}
        {(title || description) && (
          <div className="mb-8">
            {title && (
              <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
            )}
            {description && (
              <p className="text-muted-foreground mt-2">{description}</p>
            )}
          </div>
        )}

        {/* Custom Header */}
        {header}

        {/* Main Content */}
        {navPosition === 'left' ? (
          <div className="flex gap-8">
            {/* Side Navigation */}
            {showNav && (
              <nav
                className={cn(
                  'shrink-0',
                  navWidthClasses[navWidth],
                  stickyNav && 'sticky top-4 self-start'
                )}
              >
                <div className="space-y-1">
                  {sections.map((section) => (
                    <SettingsNavItem
                      key={section.id}
                      section={section}
                      isActive={section.id === currentSectionId}
                      onClick={() => onSectionChange?.(section.id)}
                    />
                  ))}
                </div>
              </nav>
            )}

            {/* Section Content */}
            <div className="settings-content flex-1 p-6">
              {currentSection && (
                <SettingsSectionContent section={currentSection} />
              )}
            </div>
          </div>
        ) : (
          <div>
            {/* Top Navigation */}
            {showNav && (
              <nav className="flex gap-1 mb-8 border-b pb-4 overflow-x-auto">
                {sections.map((section) => (
                  <button
                    key={section.id}
                    onClick={() => onSectionChange?.(section.id)}
                    className={cn(
                      'px-4 py-2 text-sm font-medium rounded-md whitespace-nowrap transition-colors',
                      section.id === currentSectionId
                        ? 'bg-primary text-primary-foreground'
                        : 'text-muted-foreground hover:bg-muted'
                    )}
                  >
                    {section.title}
                  </button>
                ))}
              </nav>
            )}

            {/* Section Content */}
            <div className="settings-content p-6">
              {currentSection && (
                <SettingsSectionContent section={currentSection} />
              )}
            </div>
          </div>
        )}

        {/* Actions Bar */}
        {(saveButton || discardButton || hasChanges) && (
          <div
            className={cn(
              'sticky bottom-0 bg-background border-t p-4 mt-8 flex items-center justify-between',
              !hasChanges && 'opacity-50'
            )}
          >
            <div className="text-sm text-muted-foreground">
              {hasChanges && 'You have unsaved changes'}
            </div>
            <div className="flex items-center gap-3">
              {discardButton}
              {saveButton}
            </div>
          </div>
        )}

        {/* Custom Actions */}
        {actions && <div className="mt-6">{actions}</div>}

        {/* Footer */}
        {footer}

        {/* Children */}
        {children}
      </div>
    );
  }
);

SettingsLayout.displayName = 'SettingsLayout';

export default SettingsLayout;
