"use client";

import React from "react";
import { X, Paperclip } from "lucide-react";
import { cn } from "../../lib/utils";

export interface FilePreviewFile {
  url: string;
  type: "image" | "file";
  name: string;
}

export interface FilePreviewProps {
  file: FilePreviewFile;
  darkMode?: boolean;
  onRemove: () => void;
  className?: string;
}

export function FilePreview({
  file,
  darkMode = false,
  onRemove,
  className,
}: FilePreviewProps) {
  return (
    <div
      className={cn(
        "mb-3 p-3 rounded-lg flex items-center justify-between",
        darkMode ? "bg-gray-700" : "bg-gradient-to-r from-pink-50 to-blue-50",
        className,
      )}
    >
      <div className="flex items-center gap-3 flex-1 min-w-0">
        {file.type === "image" ? (
          <img
            src={file.url}
            alt="Preview"
            className="w-16 h-16 object-cover rounded-lg"
          />
        ) : (
          <div
            className={cn(
              "w-16 h-16 rounded-lg flex items-center justify-center",
              darkMode
                ? "bg-gray-600"
                : "bg-gradient-to-br from-pink-100 to-blue-100",
            )}
          >
            <Paperclip size={24} />
          </div>
        )}
        <span
          className={cn(
            "text-sm truncate",
            darkMode ? "text-gray-300" : "text-gray-700",
          )}
        >
          {file.name}
        </span>
      </div>

      <button
        onClick={onRemove}
        className={cn(
          "p-1.5 rounded-lg transition-colors",
          darkMode
            ? "hover:bg-red-900/30 text-red-400"
            : "hover:bg-red-100 text-red-600",
        )}
        title="Remove file"
      >
        <X size={16} />
      </button>
    </div>
  );
}

export default FilePreview;
