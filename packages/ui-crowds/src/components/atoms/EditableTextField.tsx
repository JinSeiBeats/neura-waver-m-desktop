"use client";

import React, { useState, useEffect, useRef } from "react";
import { Check, X, Pencil } from "lucide-react";
import { cn } from "../../lib/utils";

export interface EditableTextFieldProps {
  value: string;
  onSave: (value: string) => void | Promise<void>;
  placeholder?: string;
  multiline?: boolean;
  disabled?: boolean;
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  label?: string;
  className?: string;
  inputClassName?: string;
  type?: "text" | "date" | "number" | "email" | "url";
}

export const EditableTextField: React.FC<EditableTextFieldProps> = ({
  value,
  onSave,
  placeholder = "Enter text...",
  multiline = false,
  disabled = false,
  required = false,
  minLength,
  maxLength,
  label,
  className,
  inputClassName,
  type = "text",
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(value);
  const [isSaving, setIsSaving] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);

  // Helper function to extract date portion from ISO 8601 string
  const extractDateForInput = (val: string): string => {
    if (type === "date" && val) {
      // If it's an ISO 8601 date (contains 'T'), extract just the YYYY-MM-DD part
      if (val.includes("T")) {
        return val.split("T")[0];
      }
    }
    return val;
  };

  useEffect(() => {
    setEditValue(extractDateForInput(value));
  }, [value, type]);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      if (multiline) {
        inputRef.current.setSelectionRange(editValue.length, editValue.length);
      } else {
        (inputRef.current as HTMLInputElement).select();
      }
    }
  }, [isEditing]);

  const validateValue = (val: string): string | null => {
    if (required && !val.trim()) {
      return "This field is required";
    }
    if (minLength && val.trim().length < minLength) {
      return `Must be at least ${minLength} characters`;
    }
    if (maxLength && val.trim().length > maxLength) {
      return `Must be at most ${maxLength} characters`;
    }
    return null;
  };

  const handleSave = async () => {
    const error = validateValue(editValue);
    if (error) {
      setValidationError(error);
      return;
    }

    if (editValue === value) {
      setIsEditing(false);
      setValidationError(null);
      return;
    }

    setIsSaving(true);
    try {
      await onSave(editValue);
      setIsEditing(false);
      setValidationError(null);
    } catch (error) {
      console.error("Failed to save:", error);
      setEditValue(value); // Revert on error
      setValidationError(null);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setEditValue(value);
    setIsEditing(false);
    setValidationError(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!multiline && e.key === "Enter") {
      e.preventDefault();
      handleSave();
    } else if (e.key === "Escape") {
      handleCancel();
    } else if (multiline && e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      handleSave();
    }
  };

  if (disabled && !value) {
    return (
      <div className={cn("text-nav-accent-dim italic", className)}>
        {placeholder}
      </div>
    );
  }

  return (
    <div className={cn("group relative", className)}>
      {label && (
        <label className="block text-sm font-medium mb-1">
          {label}
          {required && <span className="text-destructive ml-1">*</span>}
        </label>
      )}

      {isEditing ? (
        <div className="relative">
          {multiline ? (
            <textarea
              ref={inputRef as React.RefObject<HTMLTextAreaElement>}
              value={editValue}
              onChange={(e) => {
                setEditValue(e.target.value);
                setValidationError(null);
              }}
              onKeyDown={handleKeyDown}
              placeholder={placeholder}
              disabled={isSaving}
              rows={4}
              minLength={minLength}
              maxLength={maxLength}
              className={cn(
                "w-full px-3 py-2 border rounded-md resize-none",
                "focus:outline-none focus:ring-2 focus:ring-primary",
                "disabled:opacity-50",
                validationError && "border-destructive focus:ring-destructive",
                inputClassName,
              )}
            />
          ) : (
            <input
              ref={inputRef as React.RefObject<HTMLInputElement>}
              type={type}
              value={editValue}
              onChange={(e) => {
                setEditValue(e.target.value);
                setValidationError(null);
              }}
              onKeyDown={handleKeyDown}
              placeholder={placeholder}
              disabled={isSaving}
              minLength={minLength}
              maxLength={maxLength}
              className={cn(
                "w-full px-3 py-2 border rounded-md",
                "focus:outline-none focus:ring-2 focus:ring-primary",
                "disabled:opacity-50",
                validationError && "border-destructive focus:ring-destructive",
                inputClassName,
              )}
            />
          )}

          {validationError && (
            <p className="text-sm text-destructive mt-1">{validationError}</p>
          )}

          <div className="flex items-center gap-2 mt-2">
            <button
              onClick={handleSave}
              disabled={isSaving || !!validateValue(editValue)}
              className={cn(
                "flex items-center gap-1 px-3 py-1 text-sm rounded-md",
                "bg-primary text-white hover:bg-primary/90",
                "disabled:opacity-50 disabled:cursor-not-allowed",
                "transition-colors",
              )}
            >
              <Check className="w-4 h-4" />
              {isSaving ? "Saving..." : "Save"}
            </button>
            <button
              onClick={handleCancel}
              disabled={isSaving}
              className={cn(
                "flex items-center gap-1 px-3 py-1 text-sm rounded-md",
                "border border-border hover:bg-muted",
                "disabled:opacity-50 disabled:cursor-not-allowed",
                "transition-colors",
              )}
            >
              <X className="w-4 h-4" />
              Cancel
            </button>
            {multiline && (
              <span className="text-xs text-nav-accent-dim ml-auto">
                Ctrl/Cmd + Enter to save
              </span>
            )}
          </div>
        </div>
      ) : (
        <div
          onClick={() => !disabled && setIsEditing(true)}
          className={cn(
            "relative px-3 py-2 rounded-md border border-transparent",
            !disabled && "hover:border-border hover:bg-muted/50 cursor-pointer",
            "transition-colors",
            !value && "text-nav-accent-dim italic",
          )}
        >
          {multiline ? (
            <div className="whitespace-pre-wrap break-words">
              {value || placeholder}
            </div>
          ) : (
            <div className="truncate">
              {extractDateForInput(value) || placeholder}
            </div>
          )}

          {!disabled && (
            <Pencil className="absolute right-2 top-2 w-4 h-4 text-nav-accent-dim opacity-0 group-hover:opacity-100 transition-opacity" />
          )}
        </div>
      )}
    </div>
  );
};
