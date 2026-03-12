"use client";

import React, { useCallback, useState } from "react";
import { Upload, X, File } from "lucide-react";
import { cn } from "../../lib/utils";

export interface FileUploadZoneProps {
  onFilesSelected: (files: File[]) => void;
  onFileRemove?: (index: number) => void;
  accept?: string;
  maxFiles?: number;
  maxSizeMB?: number;
  existingFiles?: { name: string; url?: string }[];
  disabled?: boolean;
  className?: string;
}

export const FileUploadZone: React.FC<FileUploadZoneProps> = ({
  onFilesSelected,
  onFileRemove,
  accept = "*",
  maxFiles = 5,
  maxSizeMB = 10,
  existingFiles = [],
  disabled = false,
  className,
}) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validateFiles = (files: FileList): File[] => {
    const validFiles: File[] = [];
    const maxBytes = maxSizeMB * 1024 * 1024;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];

      if (file.size > maxBytes) {
        setError(`File "${file.name}" exceeds ${maxSizeMB}MB limit`);
        continue;
      }

      if (existingFiles.length + validFiles.length >= maxFiles) {
        setError(`Maximum ${maxFiles} files allowed`);
        break;
      }

      validFiles.push(file);
    }

    return validFiles;
  };

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragOver(false);
      setError(null);

      if (disabled) return;

      const files = validateFiles(e.dataTransfer.files);
      if (files.length > 0) {
        onFilesSelected(files);
      }
    },
    [disabled, onFilesSelected, maxFiles, maxSizeMB, existingFiles.length],
  );

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setError(null);
      if (e.target.files) {
        const files = validateFiles(e.target.files);
        if (files.length > 0) {
          onFilesSelected(files);
        }
      }
    },
    [onFilesSelected, maxFiles, maxSizeMB, existingFiles.length],
  );

  const handleDragOver = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      if (!disabled) {
        setIsDragOver(true);
      }
    },
    [disabled],
  );

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  return (
    <div className={cn("space-y-3", className)}>
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={cn(
          "relative border-2 border-dashed rounded-lg p-6 transition-colors",
          isDragOver && !disabled && "border-primary bg-primary/5",
          !isDragOver && "border-border hover:border-primary/50",
          disabled && "opacity-50 cursor-not-allowed",
          !disabled && "cursor-pointer",
        )}
      >
        <input
          type="file"
          onChange={handleFileInput}
          accept={accept}
          multiple={maxFiles > 1}
          disabled={disabled}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
        />

        <div className="flex flex-col items-center justify-center gap-2 text-center">
          <Upload
            className={cn(
              "w-8 h-8",
              isDragOver ? "text-primary" : "text-nav-accent-dim",
            )}
          />
          <div className="text-sm">
            <span className="font-semibold text-primary">Click to upload</span>
            {" or drag and drop"}
          </div>
          <p className="text-xs text-nav-accent-dim">
            {accept !== "*" ? `${accept} files` : "Any file type"} (max{" "}
            {maxSizeMB}MB each, up to {maxFiles} files)
          </p>
        </div>
      </div>

      {error && <div className="text-sm text-destructive">{error}</div>}

      {existingFiles.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-medium">Uploaded Files:</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {existingFiles.map((file, index) => {
              // Check if file is an image by URL extension, filename extension, or if it's from image storage
              const isImage =
                file.url &&
                (/\.(jpg|jpeg|png|gif|webp|svg)$/i.test(file.url) ||
                  /\.(jpg|jpeg|png|gif|webp|svg)$/i.test(file.name) ||
                  file.url.includes("/order-assets/") || // Supabase storage bucket for order assets
                  file.url.includes("profile-images/")); // Profile images folder

              return (
                <div
                  key={index}
                  className="relative group aspect-square bg-muted rounded-lg overflow-hidden border border-border hover:border-primary/50 transition-colors"
                >
                  {file.url ? (
                    <a
                      href={file.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block w-full h-full"
                    >
                      {isImage ? (
                        <img
                          src={file.url}
                          alt={file.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center p-2">
                          <File className="w-12 h-12 text-nav-accent-dim mb-2" />
                          <span className="text-xs text-center truncate w-full px-1">
                            {file.name}
                          </span>
                        </div>
                      )}
                    </a>
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-2">
                      <File className="w-12 h-12 text-nav-accent-dim mb-2" />
                      <span className="text-xs text-center truncate w-full px-1">
                        {file.name}
                      </span>
                    </div>
                  )}

                  {onFileRemove && !disabled && (
                    <button
                      onClick={() => onFileRemove(index)}
                      className="absolute top-1 right-1 p-1 bg-destructive/90 hover:bg-destructive rounded-full transition-colors opacity-0 group-hover:opacity-100"
                      aria-label="Remove file"
                    >
                      <X className="w-4 h-4 text-destructive-foreground" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
