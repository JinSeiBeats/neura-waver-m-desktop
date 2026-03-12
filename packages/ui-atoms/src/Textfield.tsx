import React, { useState } from "react";
import { Eye, EyeOff, X } from "lucide-react";

/**
 * Props for Textfield
 * @param value - Input value
 * @param onChange - Change handler
 * @param placeholder - Placeholder text
 * @param inputType - Input type (e.g. text, password)
 * @param style - Custom style
 * @param regex - Regex to validate input
 * @param className - Custom class
 * @param required - Required flag
 * @param showClear - Show clear button
 */
export interface TextfieldProps {
  id?: string;
  value?: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  onFocus?: () => void;
  onBlur?: () => void;
  placeholder?: string;
  style?: React.CSSProperties;
  inputType?: string;
  className?: string;
  inputClassName?: string;
  regexPattern?: RegExp;
  required?: boolean;
  showClear?: boolean;
  disabled?: boolean;
}

/**
 * Atom: Textfield
 * Flexible input field supporting text, password (with toggle), and clear button.
 */
export const Textfield: React.FC<TextfieldProps> = ({
  id,
  value,
  onChange,
  onKeyDown,
  onFocus,
  onBlur,
  placeholder = "",
  inputType = "text",
  style = {},
  className = "",
  inputClassName = "",
  required = false,
  showClear = false,
  regexPattern,
  disabled = false,
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = inputType === "password";
  // Determine actual input type based on password toggle
  const actualType = isPassword
    ? showPassword
      ? "text"
      : "password"
    : inputType;

  // Handler to clear input
  const handleClear = () => {
    onChange({ target: { value: "" } } as React.ChangeEvent<HTMLInputElement>);
  };

  // Show clear button if enabled and value exists
  const showClearButton = showClear && value;
  // Show password toggle if inputType is password
  const showPasswordButton = isPassword;
  // Adjust input padding for buttons
  let inputPaddingRight = "pr-sm";
  if (showClearButton && showPasswordButton) inputPaddingRight = "pr-2xl";
  else if (showClearButton || showPasswordButton) inputPaddingRight = "pr-xl";

  return (
    <div
      className={`position-relative w-100 ${className || ""}`.trim()}
      style={{ ...style }}
    >
      <input
        id={id}
        type={actualType}
        value={value}
        onChange={onChange}
        onKeyDown={onKeyDown}
        onFocus={onFocus}
        onBlur={onBlur}
        placeholder={placeholder}
        pattern={regexPattern?.source}
        className={`bg-card text-nav-accent-dim border-radius-xl border-textfield font-size-md pt-xs pb-xs pl-sm ${inputPaddingRight} w-100 h-4rem placeholder:text-nav-accent-dim/50 ${inputClassName}`.trim()}
        style={{ ...style }}
        required={required}
        disabled={disabled}
      />
      {/* Show clear button if enabled */}
      {showClearButton && (
        <button
          type="button"
          aria-label="Clear text"
          onClick={handleClear}
          className={`absolute ${showPasswordButton ? "right-10" : "right-3"} top-1/2 -translate-y-1/2 p-1 text-nav-accent-dim hover:text-primary focus:outline-none cursor-pointer border-none bg-none`}
          tabIndex={-1}
        >
          {<X size={24} />}
        </button>
      )}
      {/* Show password toggle if inputType is password */}
      {showPasswordButton && (
        <button
          type="button"
          tabIndex={-1}
          aria-label={showPassword ? "Hide password" : "Show password"}
          onClick={() => setShowPassword((v) => !v)}
          className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-nav-accent-dim hover:text-primary focus:outline-none cursor-pointer border-none bg-none"
        >
          {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
        </button>
      )}
    </div>
  );
};
