import React from "react";
import { cn } from "../..";
import { ComboBox, ComboBoxItem, Container, Label } from "../atoms";

/**
 * Props for ComboBoxWithLabel
 * @param items - Array of items to display in the dropdown
 * @param value - Currently selected value
 * @param onChange - Value change handler
 * @param labelText - Text for the label
 * @param placeholder - Placeholder text when no value is selected
 * @param disabled - Whether the combobox is disabled
 * @param required - Whether the field is required
 * @param size - Size variant of the combobox
 * @param className - Custom class for the root container
 * @param style - Custom style for the root container
 * @param labelClassName - Custom class for the label
 * @param labelStyle - Custom style for the label
 * @param comboBoxClassName - Custom class for the ComboBox container
 * @param comboBoxStyle - Custom style for the ComboBox container
 * @param triggerClassName - Custom class for the trigger button
 * @param triggerStyle - Custom style for the trigger button
 * @param contentClassName - Custom class for the dropdown content
 * @param contentStyle - Custom style for the dropdown content
 * @param itemClassName - Custom class for dropdown items
 * @param itemStyle - Custom style for dropdown items
 * @param selectedItemClassName - Custom class for the selected item
 * @param scrollButtonClassName - Custom class for scroll buttons
 * @param viewportClassName - Custom class for the viewport
 * @param iconClassName - Custom class for the chevron icon
 * @param error - Error message to display
 * @param errorClassName - Custom class for error message
 * @param helpText - Help text to display below the combobox
 * @param helpTextClassName - Custom class for help text
 */
export interface ComboBoxWithLabelProps {
  items: ComboBoxItem[];
  value?: string;
  onChange: (value: string) => void;
  labelText: string;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
  style?: React.CSSProperties;
  labelClassName?: string;
  labelStyle?: React.CSSProperties;
  comboBoxClassName?: string;
  comboBoxStyle?: React.CSSProperties;
  triggerClassName?: string;
  triggerStyle?: React.CSSProperties;
  contentClassName?: string;
  contentStyle?: React.CSSProperties;
  itemClassName?: string;
  itemStyle?: React.CSSProperties;
  selectedItemClassName?: string;
  scrollButtonClassName?: string;
  viewportClassName?: string;
  iconClassName?: string;
  error?: string;
  errorClassName?: string;
  helpText?: string;
  helpTextClassName?: string;
}

/**
 * Molecule: ComboBoxWithLabel
 * A ComboBox component with an integrated label, error handling, and help text.
 * Provides a complete form field experience with proper spacing and styling.
 */
export const ComboBoxWithLabel: React.FC<ComboBoxWithLabelProps> = ({
  items,
  value,
  onChange,
  labelText,
  placeholder = "Select an option...",
  disabled = false,
  required = false,
  size = "md",
  className = "",
  style = {},
  labelClassName = "",
  labelStyle = {},
  comboBoxClassName = "",
  comboBoxStyle = {},
  triggerClassName = "",
  triggerStyle = {},
  contentClassName = "",
  contentStyle = {},
  itemClassName = "",
  itemStyle = {},
  selectedItemClassName = "",
  scrollButtonClassName = "",
  viewportClassName = "",
  iconClassName = "",
  error,
  errorClassName = "",
  helpText,
  helpTextClassName = "",
}) => {
  // Default container styles
  const defaultContainerClass = cn("w-full space-y-2", className);

  // Default error styles
  const defaultErrorClass = cn("text-sm text-red-600", errorClassName);

  // Default help text styles
  const defaultHelpTextClass = cn(
    "text-sm text-nav-accent-dim",
    helpTextClassName,
  );

  // Apply error state to trigger if there's an error
  const triggerWithErrorClass = cn(
    error && "border-red-500 focus:ring-red-500 focus:border-red-500",
    triggerClassName,
  );

  return (
    <Container className={defaultContainerClass} style={style}>
      {/* Label */}
      <Label className={labelClassName} style={labelStyle}>
        {labelText}
      </Label>

      {/* ComboBox */}
      <ComboBox
        items={items}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        required={required}
        size={size}
        className={comboBoxClassName}
        style={comboBoxStyle}
        triggerClassName={triggerWithErrorClass}
        triggerStyle={triggerStyle}
        contentClassName={contentClassName}
        contentStyle={contentStyle}
        itemClassName={itemClassName}
        itemStyle={itemStyle}
        selectedItemClassName={selectedItemClassName}
        scrollButtonClassName={scrollButtonClassName}
        viewportClassName={viewportClassName}
        iconClassName={iconClassName}
      />

      {/* Error Message */}
      {error && <div className={defaultErrorClass}>{error}</div>}

      {/* Help Text */}
      {helpText && !error && (
        <div className={defaultHelpTextClass}>{helpText}</div>
      )}
    </Container>
  );
};
