import React from "react";
import { X } from "lucide-react";

/**
 * Props for PriceField
 * @param value - Input value (string representation of price)
 * @param onChange - Change handler that returns the formatted price string
 * @param placeholder - Placeholder text
 * @param style - Custom style
 * @param className - Custom class for the outer container
 * @param inputClassName - Custom class for the input element (for borders, etc.)
 * @param required - Required flag
 * @param showClear - Show clear button
 * @param disabled - Disabled state
 * @param min - Minimum value
 * @param max - Maximum value
 * @param currency - Currency symbol to display (optional)
 */
export interface PriceFieldProps {
  value?: string;
  onChange: (value: string) => void;
  placeholder?: string;
  style?: React.CSSProperties;
  className?: string;
  inputClassName?: string;
  required?: boolean;
  showClear?: boolean;
  disabled?: boolean;
  min?: number;
  max?: number;
  currency?: string;
}

/**
 * Atom: PriceField
 * Specialized input field for price inputs with German/European formatting (comma as decimal separator).
 * Accepts inputs like "24,88" or "12,23" and validates numeric input.
 */
export const PriceField: React.FC<PriceFieldProps> = ({
  value = "",
  onChange,
  placeholder = "0,00",
  style = {},
  className = "",
  inputClassName = "",
  required = false,
  showClear = false,
  disabled = false,
  min,
  max,
  currency,
}) => {
  // Format and validate price input
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value;

    // Allow empty input
    if (inputValue === "") {
      onChange("");
      return;
    }

    // Regular expression to match German/European price format
    // Allows: 123,45 or 123 or ,45 or 0,45 etc.
    const priceRegex = /^(\d{1,})?(,\d{0,2})?$/;

    // Only allow valid price format
    if (priceRegex.test(inputValue)) {
      // Additional validation for min/max if provided
      if (min !== undefined || max !== undefined) {
        // Convert to number for validation (replace comma with dot)
        const numericValue = parseFloat(inputValue.replace(",", "."));

        if (!isNaN(numericValue)) {
          if (min !== undefined && numericValue < min) return;
          if (max !== undefined && numericValue > max) return;
        }
      }

      onChange(inputValue);
    }
  };

  // Handler to clear input
  const handleClear = () => {
    onChange("");
  };

  // Show clear button if enabled and value exists
  const showClearButton = showClear && value;

  // Adjust input padding for buttons
  const inputPaddingRight = showClearButton ? "pr-xl" : "pr-sm";

  // Base input classes
  const baseInputClasses = `bg-card text-foreground font-size-md pt-xs pb-xs w-100 h-4rem`;

  // Combine base classes with custom input classes
  const inputClasses =
    `${baseInputClasses} ${currency ? "pl-xl" : "pl-sm"} ${inputPaddingRight} ${inputClassName}`.trim();

  return (
    <div
      className={`position-relative ${className || ""}`.trim()}
      style={{ ...style }}
    >
      {currency && (
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-nav-accent-dim font-size-md pointer-events-none z-10">
          {currency}
        </span>
      )}
      <input
        type="text"
        value={value}
        onChange={handleInputChange}
        placeholder={placeholder}
        className={inputClasses}
        required={required}
        disabled={disabled}
        inputMode="decimal"
      />
      {/* Show clear button if enabled */}
      {showClearButton && (
        <button
          type="button"
          aria-label="Clear price"
          onClick={handleClear}
          className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-foreground hover:text-nav-accent-dim focus:outline-none cursor-pointer border-none bg-none z-10"
          tabIndex={-1}
        >
          <X size={24} />
        </button>
      )}
    </div>
  );
};
