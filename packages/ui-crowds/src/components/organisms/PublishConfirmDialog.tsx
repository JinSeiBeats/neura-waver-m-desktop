"use client";

import React from "react";
import { X, Send } from "lucide-react";
import { CustomButton } from "../atoms/CustomButton";
import { cn } from "../../lib/utils";

export interface PublishConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  className?: string;
}

export const PublishConfirmDialog: React.FC<PublishConfirmDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  className,
}) => {
  const handleConfirm = () => {
    onConfirm();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div
      className={cn(
        "fixed inset-0 z-50 flex items-center justify-center",
        className,
      )}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />

      {/* Dialog */}
      <div className="relative bg-card rounded-lg shadow-lg w-full max-w-md border-2 border-secondary">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <h2 className="text-2xl font-bold">Publish to Marketplace</h2>
          <button
            onClick={onClose}
            className="text-nav-accent-dim hover:text-primary transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          <p className="text-nav-accent-dim">
            Are you sure you want to publish this order to the job marketplace?
            It will be visible to all creators on the platform.
          </p>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-6 border-t border-border">
          <CustomButton onClick={onClose} variant="outline">
            Cancel
          </CustomButton>
          <CustomButton
            onClick={handleConfirm}
            className="bg-primary hover:bg-primary/90 text-white font-semibold flex items-center gap-2"
          >
            <Send className="w-4 h-4" />
            Publish
          </CustomButton>
        </div>
      </div>
    </div>
  );
};
