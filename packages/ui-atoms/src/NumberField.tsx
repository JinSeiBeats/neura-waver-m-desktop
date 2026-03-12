import React from "react";
import { X } from "lucide-react";

/**
 * Props for NumberField
 * @param value - Input value
 * @param onChange - Change handler
 * @param placeholder - Placeholder text
 * @param style - Custom style
 * @param className - Custom class
 * @param required - Required flag
 * @param showClear - Show clear button
 * @param min - Minimum value
 * @param max - Maximum value
 * @param step - Step value
 * @param disabled - Disabled state
 */
export interface NumberFieldProps {
  value?: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  style?: React.CSSProperties;
  className?: string;
  required?: boolean;
  showClear?: boolean;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
}

/**
 * Atom: NumberField
 * Specialized input field for number inputs with min/max/step support and clear button.
 */
export const NumberField: React.FC<NumberFieldProps> = ({
  value,
  onChange,
  placeholder = "",
  style = {},
  className = "",
  required = false,
  showClear = false,
  min,
  max,
  step,
  disabled = false,
}) => {
  // Helper function to clamp value within min/max bounds
  const clampValue = (val: number): number => {
    if (min !== undefined && val < min) return min;
    if (max !== undefined && val > max) return max;
    return val;
  };

  // Handler to clear input
  const handleClear = () => {
    onChange({ target: { value: "" } } as React.ChangeEvent<HTMLInputElement>);
  };

  // Handle input change with immediate feedback for invalid values
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value;

    // Allow empty input for better UX
    if (inputValue === "") {
      onChange(e);
      return;
    }

    const numValue = parseFloat(inputValue);

    // If it's not a valid number, don't update
    if (isNaN(numValue)) {
      return;
    }

    // Allow the input to show the typed value, but we'll clamp on blur
    onChange(e);
  };

  // Handle blur to apply clamping when user finishes editing
  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const inputValue = e.target.value;

    if (inputValue === "") {
      return;
    }

    const numValue = parseFloat(inputValue);

    if (isNaN(numValue)) {
      // Reset to previous valid value or min value
      const fallbackValue = min !== undefined ? min.toString() : "0";
      onChange({
        target: { value: fallbackValue },
      } as React.ChangeEvent<HTMLInputElement>);
      return;
    }

    const clampedValue = clampValue(numValue);

    // Only update if the value was actually clamped
    if (clampedValue !== numValue) {
      onChange({
        target: { value: clampedValue.toString() },
      } as React.ChangeEvent<HTMLInputElement>);
    }
  };

  // Show clear button if enabled and value exists
  const showClearButton = showClear && value;

  // Adjust input padding for clear button and spinner
  const inputPaddingRight = showClearButton ? "pr-xl" : "pr-lg";

  // Base input classes - simple and clean with right padding for spinner
  const inputClasses =
    `bg-card text-foreground font-size-md py-sm pl-sm w-100 h-3rem ${inputPaddingRight}`.trim();

  return (
    <div className={`position-relative w-100 ${className || ""}`.trim()}>
      <input
        type="number"
        value={value}
        onChange={handleInputChange}
        onBlur={handleBlur}
        placeholder={placeholder}
        className={inputClasses}
        style={{
          border: "none",
          outline: "none",
          ...style,
        }}
        required={required}
        disabled={disabled}
        min={min}
        max={max}
        step={step}
      />
      {/* Show clear button if enabled */}
      {showClearButton && (
        <button
          type="button"
          aria-label="Clear number"
          onClick={handleClear}
          className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-foreground hover:text-nav-accent-dim focus:outline-none cursor-pointer border-none bg-none"
          tabIndex={-1}
        >
          <X size={24} />
        </button>
      )}
    </div>
  );
};
