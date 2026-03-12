import React from "react";
import { cn } from "@/lib/utils";
import { Container } from "../atoms";
import { Tags, TagsProps } from "../organisms";

/**
 * Props for ProfileAboutSection
 * @param title - Section title (default: "Über mich")
 * @param bio - Long bio text
 * @param subsections - Array of subsections (Interessen, Persönlichkeit, Contentstil)
 * @param className - Additional CSS classes
 * @param style - Custom inline styles
 */
export interface ProfileAboutSectionProps {
  title?: string;
  bio: string;
  subsections: TagsProps[];
  className?: string;
  style?: React.CSSProperties;
  // Edit mode props
  isEditMode?: boolean;
  onBioChange?: (bio: string) => void;
}

/**
 * Organism: ProfileAboutSection
 * About me section with bio and three subsections with tags.
 * Exact dimensions: 781x444px as per Figma design.
 */
export const ProfileAboutSection: React.FC<ProfileAboutSectionProps> = ({
  title = "Über mich",
  bio,
  subsections,
  className,
  style,
  isEditMode = false,
  onBioChange,
}) => {
  return (
    <Container
      className={cn(
        "gradient-calm rounded-xl shadow-sm border",
        "overflow-hidden",
        // Responsive sizing - removed fixed height for content flexibility
        "w-full",
        "p-4 sm:p-6",
        className,
      )}
      style={{
        borderColor: "hsl(var(--nav-accent) / 0.35)",
        boxShadow: "0 0 20px hsl(var(--nav-accent) / 0.12)",
        ...style,
      }}
    >
      {/* Title */}
      <h2 className="text-xl sm:text-2xl font-bold text-foreground mb-4 sm:mb-6">
        {title}
      </h2>

      {/* Bio text or textarea */}
      <div className="mb-8">
        {isEditMode ? (
          <textarea
            value={bio}
            onChange={(e) => onBioChange?.(e.target.value)}
            placeholder="Tell us about yourself, your content style, and what makes you unique..."
            className="w-full min-h-[200px] p-3 text-foreground text-base leading-relaxed border border-accent-dim rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-vertical"
          />
        ) : (
          <p className="text-nav-accent-dim text-base leading-relaxed whitespace-pre-wrap break-words">
            {bio}
          </p>
        )}
      </div>
    </Container>
  );
};
