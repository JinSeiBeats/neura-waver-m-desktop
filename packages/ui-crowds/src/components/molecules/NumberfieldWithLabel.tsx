import React, { useEffect, useState } from "react";
import { Container, Label, NumberField } from "../atoms";

/**
 * Props for NumberfieldWithLabel
 * @param value - Current counter value
 * @param onChange - Value change handler
 * @param min - Minimum value (default: 0)
 * @param max - Maximum value (default: 100)
 * @param step - Step size for increment/decrement (default: 1)
 * @param disabled - Disabled state
 * @param className - Custom class for the container
 * @param style - Custom style for the container
 * @param ariaLabel - Accessible label for screen readers
 */
export interface NumberfieldWithLabelProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  className?: string;
  labelClassName?: string;
  fieldClassName?: string;
  style?: React.CSSProperties;
  ariaLabel?: string;
}

/**
 * Molecule: NumberfieldWithLabel
 * A number input field with a label that supports min/max constraints and custom step sizes.
 * Allows direct value entry and validation.
 */
export const NumberfieldWithLabel: React.FC<NumberfieldWithLabelProps> = ({
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  className = "",
  labelClassName = "",
  style = {},
  fieldClassName = "",
  ariaLabel = "Number field",
}) => {
  const [inputValue, setInputValue] = useState(value.toString());

  // Keep internal state synchronized with prop changes
  useEffect(() => {
    setInputValue(value.toString());
  }, [value]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newInputValue = e.target.value;
    setInputValue(newInputValue);

    // If the input is empty, don't call onChange yet
    if (newInputValue === "") {
      return;
    }

    const numValue = parseFloat(newInputValue);

    // Only call onChange if it's a valid number
    if (!isNaN(numValue)) {
      onChange(numValue);
    }
  };

  return (
    <Container className={`flex flex-col ${className}`}>
      <Label className={`${labelClassName}`}>Amount</Label>
      <NumberField
        value={inputValue}
        onChange={handleInputChange}
        className={`${fieldClassName}`}
        min={min}
        max={max}
        step={step}
      />
    </Container>
  );
};
