import React from "react";

/**
 * Props for TextArea
 * @param value - Textarea value
 * @param onChange - Change handler
 * @param placeholder - Placeholder text
 * @param style - Custom style
 * @param className - Custom class
 * @param maxLength - Max character count
 * @param rows - Number of rows
 * @param showCount - Show character count
 */
export interface TextAreaProps {
  id?: string;
  value?: string;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  onKeyDown?: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void;
  placeholder?: string;
  style?: React.CSSProperties;
  className?: string;
  maxLength?: number;
  minLength?: number;
  rows?: number;
  showCount?: boolean; // If true, show character count
  disabled?: boolean;
}

/**
 * Atom: TextArea
 * Multi-line text area with optional character limit and count display.
 */
export const TextArea: React.FC<TextAreaProps> = ({
  id,
  value = "",
  onChange,
  onKeyDown,
  placeholder = "",
  style = {},
  className = "",
  maxLength = 200,
  minLength = 0,
  rows = 8,
  showCount = true,
  disabled = false,
}) => {
  return (
    <div className="w-100">
      <textarea
        id={id}
        className={`bg-card text-foreground border-radius-xl border-black-100 font-size-md pt-xs pb-xs pl-sm pr-sm w-100 box-shadow-lg ${className}`}
        value={value}
        onChange={onChange}
        onKeyDown={onKeyDown}
        placeholder={placeholder}
        style={{
          resize: "vertical" as any,
          minHeight: "10rem",
          ...style,
        }}
        maxLength={maxLength}
        minLength={minLength}
        rows={rows}
        disabled={disabled}
      />
      {/* Show character count if enabled */}
      {showCount && maxLength && (
        <div className="text-right font-size-xs text-muted-foreground mt-sm">
          {value.length} / {maxLength}
        </div>
      )}
    </div>
  );
};
