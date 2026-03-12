"use client";

import React from "react";
import { Edit2, User, Building } from "lucide-react";
import { TextArea } from "../atoms/TextArea";

export interface BiographyEditorProps {
  bio: string | null;
  isEditable: boolean;
  isEditMode: boolean;
  onBioChange: (bio: string) => void;
  userRole?: string;
  maxLength?: number;
  showCharacterCount?: boolean;
  className?: string;
}

export const BiographyEditor: React.FC<BiographyEditorProps> = ({
  bio,
  isEditable,
  isEditMode,
  onBioChange,
  userRole,
  maxLength = 500,
  showCharacterCount = true,
  className = "",
}) => {
  const currentLength = bio?.length || 0;
  const isCreator = userRole === "CREATOR";
  const isBusiness = userRole === "BUSINESS";

  const getPlaceholder = () => {
    if (isCreator)
      return "Tell us about yourself, your content style, and what makes you unique...";
    if (isBusiness)
      return "Tell us about your company, your brand values, and what you're looking for in creators...";
    return "Tell us about yourself...";
  };

  const getSectionTitle = () => {
    if (isEditMode) return "Edit Bio";
    if (isCreator) return "Über mich";
    if (isBusiness) return "About Us";
    return "Biography";
  };

  const getEmptyStateMessage = () => {
    if (isCreator)
      return "No bio provided. Share your story with potential collaborators!";
    if (isBusiness)
      return "No company description provided. Tell creators about your brand!";
    return "No bio provided";
  };

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Section Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-secondary-accent flex items-center gap-2">
          {isCreator && <User className="w-5 h-5 text-secondary-accent-soft" />}
          {isBusiness && (
            <Building className="w-5 h-5 text-secondary-accent-soft" />
          )}
          {getSectionTitle()}
        </h3>

        {isEditable && !isEditMode && (
          <button
            onClick={() => {
              /* This would be handled by parent */
            }}
            className="p-2 text-nav-accent-dim hover:text-foreground transition-colors"
          >
            <Edit2 className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Bio Content */}
      <div className="space-y-2">
        {isEditMode ? (
          <div className="space-y-2">
            <TextArea
              value={bio || ""}
              onChange={(e) => onBioChange(e.target.value)}
              placeholder={getPlaceholder()}
              rows={6}
              maxLength={maxLength}
              className="w-full resize-none"
            />

            {showCharacterCount && (
              <div className="flex justify-between text-xs text-nav-accent-dim">
                <span>
                  {isCreator &&
                    "Share your content style, interests, and collaboration preferences"}
                  {isBusiness &&
                    "Describe your brand, target audience, and campaign goals"}
                </span>
                <span
                  className={currentLength > maxLength ? "text-red-500" : ""}
                >
                  {currentLength}/{maxLength}
                </span>
              </div>
            )}
          </div>
        ) : (
          <div className="min-h-[6rem] flex items-start">
            {bio ? (
              <p className="text-nav-accent-dim leading-relaxed whitespace-pre-wrap">
                {bio}
              </p>
            ) : (
              <div className="text-center py-8 w-full border-2 border-dashed border-border rounded-lg">
                <div className="text-nav-accent-dim">
                  {isCreator && (
                    <User className="w-8 h-8 mx-auto mb-2 text-nav-accent-dim" />
                  )}
                  {isBusiness && (
                    <Building className="w-8 h-8 mx-auto mb-2 text-nav-accent-dim" />
                  )}
                  <p className="text-sm">{getEmptyStateMessage()}</p>
                  {isEditable && (
                    <p className="text-xs mt-1">Click edit to add your bio</p>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Role-specific Tips */}
      {isEditMode && (
        <div className="p-3 bg-muted/50 rounded-lg">
          <h4 className="text-sm font-medium text-primary mb-2">💡 Bio Tips</h4>
          <ul className="text-xs text-nav-accent-dim space-y-1">
            {isCreator && (
              <>
                <li>• Mention your content niches and specialties</li>
                <li>• Include your collaboration style and rates</li>
                <li>• Share what makes your content unique</li>
              </>
            )}
            {isBusiness && (
              <>
                <li>• Describe your brand values and mission</li>
                <li>• Mention your target audience and campaign goals</li>
                <li>• Include your company size and industry</li>
              </>
            )}
          </ul>
        </div>
      )}
    </div>
  );
};
