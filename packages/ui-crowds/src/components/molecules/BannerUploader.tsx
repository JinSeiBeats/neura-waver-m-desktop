"use client";

import React from "react";
import { Upload, Loader2, Image as ImageIcon } from "lucide-react";

export interface BannerUploaderProps {
  currentImage?: string | null;
  isEditable: boolean;
  isUploading?: boolean;
  onUpload?: (file: File) => Promise<void>;
  height?: number;
  className?: string;
}

export const BannerUploader: React.FC<BannerUploaderProps> = ({
  currentImage,
  isEditable,
  isUploading = false,
  onUpload,
  height = 128, // 32 * 4 = 128px (h-32)
  className = "",
}) => {
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !onUpload) return;

    try {
      await onUpload(file);
    } catch (error) {
      console.error("Banner upload failed:", error);
    }
  };

  return (
    <div
      className={`relative bg-gradient-to-r from-pink-500 to-purple-600 ${className}`}
      style={{ height: `${height}px` }}
    >
      {/* Current Banner Image */}
      {currentImage && (
        <img
          src={currentImage}
          alt="Banner"
          className="w-full h-full object-cover"
        />
      )}

      {/* Upload Overlay - Only shown in edit mode */}
      {isEditable && (
        <label className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 hover:opacity-100 transition-opacity cursor-pointer">
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
            disabled={isUploading}
          />

          <div className="text-white text-center">
            {isUploading ? (
              <>
                <Loader2 className="w-8 h-8 mx-auto mb-2 animate-spin" />
                <span className="text-sm">Uploading...</span>
              </>
            ) : (
              <>
                <Upload className="w-8 h-8 mx-auto mb-2" />
                <span className="text-sm">Upload Banner</span>
              </>
            )}
          </div>
        </label>
      )}

      {/* Empty State */}
      {!currentImage && !isEditable && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-white/70 text-center">
            <ImageIcon className="w-8 h-8 mx-auto mb-2" />
            <span className="text-sm">No banner image</span>
          </div>
        </div>
      )}
    </div>
  );
};
