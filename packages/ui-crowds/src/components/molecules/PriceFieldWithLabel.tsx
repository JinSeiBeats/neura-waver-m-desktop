import React from "react";
import { Container, Label, PriceField } from "../atoms";

/**
 * Props for PriceFieldWithLabel
 * @param value - Current price value (string in German format e.g., "24,88")
 * @param onChange - Value change handler
 * @param labelText - Label text to display
 * @param placeholder - Placeholder text
 * @param min - Minimum value
 * @param max - Maximum value
 * @param disabled - Disabled state
 * @param required - Required flag
 * @param showClear - Show clear button
 * @param currency - Currency symbol to display (optional)
 * @param className - Custom class for the container
 * @param labelClassName - Custom class for the label
 * @param fieldClassName - Custom class for the price field
 * @param style - Custom style for the container
 * @param ariaLabel - Accessible label for screen readers
 */
export interface PriceFieldWithLabelProps {
  value: string;
  onChange: (value: string) => void;
  labelText?: string;
  placeholder?: string;
  min?: number;
  max?: number;
  disabled?: boolean;
  required?: boolean;
  showClear?: boolean;
  currency?: string;
  className?: string;
  labelClassName?: string;
  fieldClassName?: string;
  inputClassName?: string;
  style?: React.CSSProperties;
  ariaLabel?: string;
}

/**
 * Molecule: PriceFieldWithLabel
 * A price input field with label that handles German/European formatting (comma as decimal separator).
 * Supports validation, min/max constraints, and currency display.
 */
export const PriceFieldWithLabel: React.FC<PriceFieldWithLabelProps> = ({
  value,
  onChange,
  labelText = "Price",
  placeholder = "0,00",
  min,
  max,
  disabled = false,
  required = false,
  showClear = false,
  currency,
  className = "",
  labelClassName = "",
  fieldClassName = "",
  inputClassName = "",
  style = {},
  ariaLabel = "Price field",
}) => {
  return (
    <Container className={`flex flex-col ${className}`} style={style}>
      <Label className={`${labelClassName}`}>{labelText}</Label>
      <PriceField
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        min={min}
        max={max}
        disabled={disabled}
        required={required}
        showClear={showClear}
        currency={currency}
        className={fieldClassName}
        inputClassName={inputClassName}
        aria-label={ariaLabel}
      />
    </Container>
  );
};
