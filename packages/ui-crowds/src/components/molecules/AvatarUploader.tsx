"use client";

import React from "react";
import { Camera, Upload, Loader2 } from "lucide-react";
import { ProfileAvatar } from "../atoms/ProfileAvatar";

export interface AvatarUploaderProps {
  currentImage?: string | null;
  userName?: string;
  size?: number;
  isEditable: boolean;
  isUploading?: boolean;
  onUpload?: (file: File) => Promise<void>;
  className?: string;
}

export const AvatarUploader: React.FC<AvatarUploaderProps> = ({
  currentImage,
  userName = "User",
  size = 80,
  isEditable,
  isUploading = false,
  onUpload,
  className = "",
}) => {
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !onUpload) return;

    try {
      await onUpload(file);
    } catch (error) {
      console.error("Avatar upload failed:", error);
    }
  };

  return (
    <div className={`relative ${className}`}>
      <ProfileAvatar
        src={currentImage ?? undefined}
        alt={userName}
        size={size}
        className="border-4 border-background"
      />

      {/* Upload Overlay - Only shown in edit mode */}
      {isEditable && (
        <label className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 hover:opacity-100 transition-opacity rounded-full cursor-pointer">
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
            disabled={isUploading}
          />

          {isUploading ? (
            <Loader2 className="w-6 h-6 text-white animate-spin" />
          ) : (
            <Camera className="w-6 h-6 text-white" />
          )}
        </label>
      )}

      {/* Upload Status Indicator */}
      {isUploading && (
        <div className="absolute -bottom-2 -right-2 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
          <Loader2 className="w-3 h-3 text-white animate-spin" />
        </div>
      )}
    </div>
  );
};
