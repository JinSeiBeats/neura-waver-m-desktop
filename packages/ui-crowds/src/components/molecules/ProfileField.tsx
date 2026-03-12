"use client";

import React from "react";
import { Edit2, Save, X } from "lucide-react";

export interface ProfileFieldProps {
  label: string;
  value: string | string[] | null;
  isEditing: boolean;
  onValueChange: (value: string | string[]) => void;
  onToggleEdit?: () => void;
  variant: "text" | "textarea" | "select" | "tags";
  placeholder?: string;
  options?: string[]; // For select variant
  maxTags?: number; // For tags variant
  rows?: number; // For textarea variant
  required?: boolean;
  className?: string;
}

export const ProfileField: React.FC<ProfileFieldProps> = ({
  label,
  value,
  isEditing,
  onValueChange,
  onToggleEdit,
  variant,
  placeholder,
  options = [],
  maxTags = 10,
  rows = 3,
  required = false,
  className = "",
}) => {
  const displayValue = Array.isArray(value) ? value.join(", ") : value || "";

  const handleTextChange = (newValue: string) => {
    onValueChange(newValue);
  };

  const handleTagsChange = (newValue: string) => {
    if (variant === "tags") {
      const tags = newValue
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean);
      if (tags.length <= maxTags) {
        onValueChange(tags);
      }
    }
  };

  return (
    <div className={`space-y-2 ${className}`}>
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-foreground">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
        {onToggleEdit && (
          <button
            onClick={onToggleEdit}
            className="p-1 text-nav-accent-dim hover:text-foreground transition-colors"
          >
            <Edit2 className="w-4 h-4" />
          </button>
        )}
      </div>

      {isEditing ? (
        <div className="space-y-2">
          {variant === "text" && (
            <input
              type="text"
              value={displayValue}
              onChange={(e) => handleTextChange(e.target.value)}
              placeholder={placeholder}
              className="w-full px-3 py-2 border border-border rounded-lg text-sm bg-background focus:ring-2 focus:ring-ring focus:border-ring"
            />
          )}

          {variant === "textarea" && (
            <textarea
              value={displayValue}
              onChange={(e) => handleTextChange(e.target.value)}
              placeholder={placeholder}
              rows={rows}
              className="w-full px-3 py-2 border border-border rounded-lg text-sm bg-background focus:ring-2 focus:ring-ring focus:border-ring resize-none"
            />
          )}

          {variant === "select" && (
            <select
              value={displayValue}
              onChange={(e) => handleTextChange(e.target.value)}
              className="w-full px-3 py-2 border border-border rounded-lg text-sm bg-background focus:ring-2 focus:ring-ring focus:border-ring"
            >
              <option value="">Select {label.toLowerCase()}</option>
              {options.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          )}

          {variant === "tags" && (
            <div className="space-y-2">
              <input
                type="text"
                value={Array.isArray(value) ? value.join(", ") : ""}
                onChange={(e) => handleTagsChange(e.target.value)}
                placeholder={placeholder || "Enter tags separated by commas"}
                className="w-full px-3 py-2 border border-border rounded-lg text-sm bg-background focus:ring-2 focus:ring-ring focus:border-ring"
              />
              <p className="text-xs text-nav-accent-dim">
                {Array.isArray(value) ? value.length : 0} / {maxTags} tags
              </p>
            </div>
          )}
        </div>
      ) : (
        <div className="min-h-[2.5rem] flex items-center">
          {displayValue ? (
            <div className="text-sm text-foreground">
              {variant === "tags" && Array.isArray(value) ? (
                <div className="flex flex-wrap gap-1">
                  {value.map((tag, index) => (
                    <span
                      key={index}
                      className="px-2 py-1 bg-muted text-nav-accent-dim rounded text-xs"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              ) : (
                <span>{displayValue}</span>
              )}
            </div>
          ) : (
            <span className="text-sm text-nav-accent-dim italic">
              No {label.toLowerCase()} provided
            </span>
          )}
        </div>
      )}
    </div>
  );
};
