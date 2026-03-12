"use client";

import React, { useState } from "react";
import {
  Upload,
  CheckCircle,
  XCircle,
  FileIcon,
  Loader2,
  Send,
  Image,
  Video,
  Trash2,
} from "lucide-react";
import { CustomCard } from "../atoms/CustomCard";
import { CustomButton } from "../atoms/CustomButton";
import { cn } from "../../lib/utils";

export interface UploadedContent {
  id: string;
  fileName: string;
  fileUrl: string;
  fileType: "image" | "video";
  uploadedAt: string;
  status: "DRAFT" | "PENDING" | "APPROVED" | "REJECTED";
  rejectionCount?: number;
}

export interface ContentReviewSectionProps {
  viewMode: "business" | "creator";
  uploadedContent?: UploadedContent[];
  isUploading?: boolean;
  onFileUpload?: (files: File[]) => Promise<void>;
  onSendForReview?: (contentId: string) => Promise<void>;
  onApprove?: (contentId: string) => Promise<void>;
  onReject?: (contentId: string, reason?: string) => Promise<void>;
  onDelete?: (contentId: string) => Promise<void>;
  disabled?: boolean;
  maxRejections?: number;
  className?: string;
}

export const ContentReviewSection: React.FC<ContentReviewSectionProps> = ({
  viewMode,
  uploadedContent = [],
  isUploading = false,
  onFileUpload,
  onSendForReview,
  onApprove,
  onReject,
  onDelete,
  disabled = false,
  maxRejections = 3,
  className,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [processingContentId, setProcessingContentId] = useState<string | null>(
    null,
  );
  const [selectedPreview, setSelectedPreview] =
    useState<UploadedContent | null>(null);

  // Debug logging
  React.useEffect(() => {
    console.log("📋 ContentReviewSection Props:", {
      viewMode,
      contentCount: uploadedContent.length,
      uploadedContent,
      isUploading,
      hasOnFileUpload: !!onFileUpload,
      hasOnSendForReview: !!onSendForReview,
      hasOnApprove: !!onApprove,
      hasOnReject: !!onReject,
      hasOnDelete: !!onDelete,
    });
  }, [
    viewMode,
    uploadedContent,
    isUploading,
    onFileUpload,
    onSendForReview,
    onApprove,
    onReject,
    onDelete,
  ]);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    if (!onFileUpload || disabled) return;

    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      await onFileUpload(files);
    }
  };

  const handleFileInput = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!onFileUpload || disabled) return;

    const files = e.target.files ? Array.from(e.target.files) : [];
    if (files.length > 0) {
      await onFileUpload(files);
    }
  };

  const handleSendForReview = async (contentId: string) => {
    if (!onSendForReview || disabled) return;
    setProcessingContentId(contentId);
    try {
      await onSendForReview(contentId);
    } finally {
      setProcessingContentId(null);
    }
  };

  const handleApprove = async (contentId: string) => {
    if (!onApprove || disabled) return;
    setProcessingContentId(contentId);
    try {
      await onApprove(contentId);
    } finally {
      setProcessingContentId(null);
    }
  };

  const handleReject = async (contentId: string) => {
    if (!onReject || disabled) return;
    setProcessingContentId(contentId);
    try {
      await onReject(contentId);
    } finally {
      setProcessingContentId(null);
    }
  };

  const handleDelete = async (contentId: string) => {
    if (!onDelete || disabled) return;

    setProcessingContentId(contentId);
    try {
      await onDelete(contentId);
    } finally {
      setProcessingContentId(null);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("de-DE", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  // Separate content by status
  const draftContent = uploadedContent.filter((c) => c.status === "DRAFT");
  const pendingContent = uploadedContent.filter((c) => c.status === "PENDING");
  const approvedContent = uploadedContent.filter(
    (c) => c.status === "APPROVED",
  );
  const rejectedContent = uploadedContent.filter(
    (c) => c.status === "REJECTED",
  );

  // Check if creator can still upload (not reached max rejections)
  const canStillUpload = !uploadedContent.some(
    (c) => (c.rejectionCount || 0) >= maxRejections,
  );

  const renderContentPreview = (
    content: UploadedContent,
    showRemove: boolean = false,
  ) => {
    return (
      <div
        className="relative group aspect-square bg-muted rounded-lg overflow-hidden border border-border hover:border-primary/50 transition-colors cursor-pointer"
        onClick={() => setSelectedPreview(content)}
      >
        {content.fileType === "image" ? (
          <img
            src={content.fileUrl}
            alt={content.fileName}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="relative w-full h-full">
            <video
              src={content.fileUrl}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center pointer-events-none">
              <Video className="w-8 h-8 text-white" />
            </div>
          </div>
        )}

        {/* Hover overlay */}
        <div className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="text-white text-center px-2">
            <div className="text-sm font-medium mb-1">Click to preview</div>
            <div className="text-xs text-white/80 truncate">
              {content.fileName}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderStatusBadge = (content: UploadedContent) => {
    if (content.status === "DRAFT") {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-1 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 text-xs font-medium rounded">
          📝 Draft
        </span>
      );
    }
    if (content.status === "PENDING") {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-1 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300 text-xs font-medium rounded">
          ⏳ Pending Review
        </span>
      );
    }
    if (content.status === "APPROVED") {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 text-xs font-medium rounded">
          <CheckCircle className="w-3 h-3" />
          Approved
        </span>
      );
    }
    if (content.status === "REJECTED") {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-1 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 text-xs font-medium rounded">
          <XCircle className="w-3 h-3" />
          Rejected ({content.rejectionCount || 0}/{maxRejections})
        </span>
      );
    }
  };

  return (
    <CustomCard className={cn("p-6", className)}>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h3 className="text-xl font-semibold">Content Review</h3>
          <p className="text-sm text-muted-foreground mt-1">
            {viewMode === "creator"
              ? canStillUpload
                ? "Upload your content for review"
                : `Maximum rejections (${maxRejections}) reached. Please contact support.`
              : "Review and approve submitted content"}
          </p>
        </div>

        {/* Creator: File Upload Zone */}
        {viewMode === "creator" && canStillUpload && (
          <div>
            <label
              htmlFor="content-upload"
              className={cn(
                "flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer transition-colors",
                isDragging
                  ? "border-primary bg-primary/5"
                  : "border-muted-foreground/25 hover:border-primary/50 hover:bg-muted/30",
                disabled && "opacity-50 cursor-not-allowed",
              )}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                {isUploading ? (
                  <>
                    <Loader2 className="w-12 h-12 mb-3 text-primary animate-spin" />
                    <p className="text-sm text-muted-foreground">
                      Uploading...
                    </p>
                  </>
                ) : (
                  <>
                    <Upload className="w-12 h-12 mb-3 text-muted-foreground" />
                    <p className="mb-2 text-sm font-medium">
                      Drag & drop your file or click here to upload it
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Supported formats: MP4, MOV, JPG, PNG (max 100MB)
                    </p>
                  </>
                )}
              </div>
              <input
                id="content-upload"
                type="file"
                className="hidden"
                onChange={handleFileInput}
                disabled={disabled || isUploading}
                accept="video/mp4,video/quicktime,image/jpeg,image/png"
                multiple
              />
            </label>
          </div>
        )}

        {/* Draft Content - Creator can send for review */}
        {viewMode === "creator" && draftContent.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-sm">
                Draft Content ({draftContent.length})
              </h4>
            </div>

            {/* Grid layout like assets */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {draftContent.map((content) => (
                <div key={content.id} className="space-y-2">
                  {renderContentPreview(content)}
                  <div className="space-y-1">
                    <p className="text-xs font-medium truncate">
                      {content.fileName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(content.uploadedAt)}
                    </p>
                    {renderStatusBadge(content)}
                    <div className="flex flex-col gap-1 pt-1">
                      <CustomButton
                        onClick={() => handleSendForReview(content.id)}
                        variant="primary"
                        size="sm"
                        disabled={
                          disabled || processingContentId === content.id
                        }
                        className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                      >
                        {processingContentId === content.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <>
                            <Send className="w-4 h-4 mr-2" />
                            Absenden
                          </>
                        )}
                      </CustomButton>
                      {onDelete && (
                        <CustomButton
                          onClick={() => handleDelete(content.id)}
                          variant="outline"
                          size="sm"
                          disabled={
                            disabled || processingContentId === content.id
                          }
                          className="w-full border-2 border-red-500 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20"
                        >
                          {processingContentId === content.id ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <>
                              <Trash2 className="w-4 h-4 mr-2" />
                              Löschen
                            </>
                          )}
                        </CustomButton>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Pending Content - Business can approve/reject */}
        {pendingContent.length > 0 && (
          <div className="space-y-3">
            <h4 className="font-semibold text-sm text-yellow-700 dark:text-yellow-300">
              {viewMode === "business"
                ? "Pending Review"
                : "Submitted for Review"}{" "}
              ({pendingContent.length})
            </h4>

            {/* Grid layout with yellow accent */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {pendingContent.map((content) => (
                <div key={content.id} className="space-y-2">
                  <div className="relative">
                    {renderContentPreview(content)}
                    {/* Yellow pending indicator */}
                    <div className="absolute -top-1 -right-1 w-6 h-6 bg-yellow-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                      ⏳
                    </div>
                  </div>

                  <div className="space-y-1">
                    <p className="text-xs font-medium truncate">
                      {content.fileName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(content.uploadedAt)}
                    </p>
                    {renderStatusBadge(content)}

                    {/* Business: Approve/Reject Actions */}
                    {viewMode === "business" && (
                      <div className="flex flex-col gap-1 pt-1">
                        <CustomButton
                          onClick={() => handleApprove(content.id)}
                          variant="primary"
                          size="sm"
                          disabled={
                            disabled || processingContentId === content.id
                          }
                          className="w-full bg-green-600 hover:bg-green-700 text-white"
                        >
                          {processingContentId === content.id ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <>
                              <CheckCircle className="w-4 h-4 mr-2" />
                              Akzeptieren
                            </>
                          )}
                        </CustomButton>
                        <CustomButton
                          onClick={() => handleReject(content.id)}
                          variant="outline"
                          size="sm"
                          disabled={
                            disabled || processingContentId === content.id
                          }
                          className="w-full border-2 border-red-500 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20"
                        >
                          {processingContentId === content.id ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <>
                              <XCircle className="w-4 h-4 mr-2" />
                              Ablehnen
                            </>
                          )}
                        </CustomButton>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Approved Content */}
        {approvedContent.length > 0 && (
          <div className="space-y-3">
            <h4 className="font-semibold text-sm text-green-700 dark:text-green-300">
              Approved Content ({approvedContent.length})
            </h4>

            {/* Grid layout with green accent */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {approvedContent.map((content) => (
                <div key={content.id} className="space-y-2">
                  <div className="relative">
                    {renderContentPreview(content)}
                    {/* Green checkmark indicator */}
                    <div className="absolute -top-1 -right-1 w-6 h-6 bg-green-600 rounded-full flex items-center justify-center text-white text-xs">
                      ✓
                    </div>
                  </div>

                  <div className="space-y-1">
                    <p className="text-xs font-medium truncate">
                      {content.fileName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Approved: {formatDate(content.uploadedAt)}
                    </p>
                    {renderStatusBadge(content)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Rejected Content */}
        {viewMode === "creator" && rejectedContent.length > 0 && (
          <div className="space-y-3">
            <h4 className="font-semibold text-sm text-red-700 dark:text-red-300">
              Rejected Content ({rejectedContent.length})
            </h4>

            {/* Grid layout with red accent */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {rejectedContent.map((content) => (
                <div key={content.id} className="space-y-2">
                  <div className="relative">
                    {renderContentPreview(content)}
                    {/* Red X indicator */}
                    <div className="absolute -top-1 -right-1 w-6 h-6 bg-red-600 rounded-full flex items-center justify-center text-white text-xs font-bold">
                      ✕
                    </div>
                  </div>

                  <div className="space-y-1">
                    <p className="text-xs font-medium truncate">
                      {content.fileName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Rejected: {formatDate(content.uploadedAt)}
                    </p>
                    {renderStatusBadge(content)}
                    {(content.rejectionCount || 0) >= maxRejections && (
                      <div className="text-xs text-red-600 dark:text-red-400 font-semibold bg-red-50 dark:bg-red-950/30 p-2 rounded">
                        Max rejections reached. Upload new content.
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Business: Waiting for Content */}
        {viewMode === "business" && uploadedContent.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            <FileIcon className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p className="text-sm">No content submitted yet</p>
            <p className="text-xs mt-1">
              Waiting for creator to upload content
            </p>
          </div>
        )}
      </div>

      {/* Preview Modal */}
      {selectedPreview && (
        <div
          className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedPreview(null)}
        >
          <div className="max-w-4xl w-full max-h-[90vh] bg-background rounded-lg overflow-hidden">
            <div className="p-4 border-b border-border flex items-center justify-between">
              <h3 className="font-semibold">{selectedPreview.fileName}</h3>
              <button
                onClick={() => setSelectedPreview(null)}
                className="text-muted-foreground hover:text-foreground"
              >
                ✕
              </button>
            </div>
            <div className="p-4 flex items-center justify-center bg-muted/30">
              {selectedPreview.fileType === "image" ? (
                <img
                  src={selectedPreview.fileUrl}
                  alt={selectedPreview.fileName}
                  className="max-w-full max-h-[70vh] object-contain"
                />
              ) : (
                <video
                  src={selectedPreview.fileUrl}
                  controls
                  className="max-w-full max-h-[70vh]"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </CustomCard>
  );
};
