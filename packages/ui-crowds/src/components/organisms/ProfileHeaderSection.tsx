"use client";

import React from "react";
import { Save, X, Loader2 } from "lucide-react";
import { AvatarUploader } from "../molecules/AvatarUploader";
import { BannerUploader } from "../molecules/BannerUploader";
import { Textfield } from "../atoms/Textfield";
import { CustomButton } from "../atoms/CustomButton";

export interface UserProfile {
  id: string;
  name?: string | null;
  username?: string | null;
  email?: string | null;
  image?: string | null;
  bannerImage?: string | null;
  tagline?: string | null;
  role?: string | null;
}

export interface UploadingStates {
  avatar: boolean;
  banner: boolean;
}

export interface ProfileHeaderSectionProps {
  user: UserProfile;
  isEditable: boolean;
  isEditMode: boolean;
  uploadingStates: UploadingStates;
  onFieldChange: (field: keyof UserProfile, value: any) => void;
  onAvatarUpload: (file: File) => Promise<void>;
  onBannerUpload: (file: File) => Promise<void>;
  onToggleEdit: () => void;
  onSave: () => void;
  onCancel: () => void;
  saving?: boolean;
  showActionButtons?: boolean;
  className?: string;
}

export const ProfileHeaderSection: React.FC<ProfileHeaderSectionProps> = ({
  user,
  isEditable,
  isEditMode,
  uploadingStates,
  onFieldChange,
  onAvatarUpload,
  onBannerUpload,
  onToggleEdit,
  onSave,
  onCancel,
  saving = false,
  showActionButtons = true,
  className = "",
}) => {
  return (
    <div className={`mb-8 -mx-6 -mt-6 ${className}`}>
      {/* Banner Section */}
      <BannerUploader
        currentImage={user.bannerImage}
        isEditable={isEditMode}
        isUploading={uploadingStates.banner}
        onUpload={onBannerUpload}
        height={128}
      />

      {/* Profile Header Content */}
      <div className="px-6 pb-6 -mt-10">
        <div className="flex items-end gap-6 mb-6">
          {/* Avatar Section */}
          <AvatarUploader
            currentImage={user.image}
            userName={user.name || "User"}
            size={80}
            isEditable={isEditMode}
            isUploading={uploadingStates.avatar}
            onUpload={onAvatarUpload}
          />

          {/* Name and Username Section */}
          <div className="flex-1">
            {isEditMode ? (
              <div className="space-y-2">
                <Textfield
                  value={user.name || ""}
                  onChange={(e) => onFieldChange("name", e.target.value)}
                  placeholder="Your Display Name"
                  className="text-3xl font-bold"
                />
                <div className="flex items-center gap-2">
                  <span className="text-lg text-nav-accent-dim">@</span>
                  <Textfield
                    value={user.username || ""}
                    onChange={(e) => onFieldChange("username", e.target.value)}
                    placeholder="your_username"
                    className="text-lg"
                  />
                </div>
                <Textfield
                  value={user.tagline || ""}
                  onChange={(e) => onFieldChange("tagline", e.target.value)}
                  placeholder="Your professional title/tagline"
                  className="text-lg"
                />
              </div>
            ) : (
              <div>
                <h1 className="text-3xl font-bold mb-1">
                  {user.name || "Loading..."}
                </h1>
                {user.username && (
                  <p className="text-lg text-nav-accent-dim mb-2">
                    @{user.username}
                  </p>
                )}
                <p className="text-lg text-nav-accent-dim">
                  {user.tagline || ""}
                </p>
              </div>
            )}
          </div>

          {/* Action Buttons - Only shown in edit mode */}
          {isEditMode && showActionButtons && (
            <div className="flex gap-2">
              <CustomButton
                onClick={onCancel}
                variant="outline"
                size="sm"
                disabled={saving}
              >
                <X className="w-4 h-4 mr-2" />
                Cancel
              </CustomButton>
              <CustomButton
                onClick={onSave}
                variant="primary"
                size="sm"
                disabled={saving}
              >
                {saving ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Save className="w-4 h-4 mr-2" />
                )}
                Save Changes
              </CustomButton>
            </div>
          )}
        </div>

        {/* Profile Action Buttons - Only in preview mode */}
        {!isEditMode && showActionButtons && (
          <div className="flex gap-3">
            {isEditable && (
              <CustomButton onClick={onToggleEdit} variant="outline" size="sm">
                Edit Profile
              </CustomButton>
            )}
            <button className="px-6 py-2 bg-primary text-white rounded-lg font-medium hover:bg-primary/90">
              Buchen
            </button>
            <button className="px-6 py-2 border border-border text-foreground rounded-lg font-medium hover:bg-accent">
              Connect
            </button>
            <button className="px-6 py-2 border border-border text-foreground rounded-lg font-medium hover:bg-accent">
              Call vereinbaren
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
