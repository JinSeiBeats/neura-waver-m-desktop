"use client";

import React, { useState } from "react";
import { X } from "lucide-react";
import { CustomButton } from "../atoms/CustomButton";
import { cn } from "../../lib/utils";

export interface SaveTemplateDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (templateName: string) => void;
  className?: string;
}

export const SaveTemplateDialog: React.FC<SaveTemplateDialogProps> = ({
  isOpen,
  onClose,
  onSave,
  className,
}) => {
  const [templateName, setTemplateName] = useState("");

  const handleSave = () => {
    if (templateName.trim()) {
      onSave(templateName.trim());
      setTemplateName("");
      onClose();
    }
  };

  const handleCancel = () => {
    setTemplateName("");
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
      <div className="absolute inset-0 bg-black/50" onClick={handleCancel} />

      {/* Dialog */}
      <div className="relative bg-card rounded-lg shadow-lg w-full max-w-md border-2 border-secondary">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <h2 className="text-2xl font-bold">Save as Template</h2>
          <button
            onClick={handleCancel}
            className="text-nav-accent-dim hover:text-primary transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          <label className="block text-sm font-medium mb-2">
            Template Name
          </label>
          <input
            type="text"
            value={templateName}
            onChange={(e) => setTemplateName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSave()}
            placeholder="Enter template name..."
            className="w-full px-4 py-3 border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary"
            autoFocus
          />
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-6 border-t border-border">
          <CustomButton onClick={handleCancel} variant="outline">
            Cancel
          </CustomButton>
          <CustomButton
            onClick={handleSave}
            disabled={!templateName.trim()}
            className="bg-primary hover:bg-primary/90 text-white font-semibold"
          >
            Save Template
          </CustomButton>
        </div>
      </div>
    </div>
  );
};
