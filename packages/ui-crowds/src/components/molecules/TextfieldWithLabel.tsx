import React from "react";
import { Textfield, Label, Container } from "../atoms/";

/**
 * Props for TextfieldWithLabel
 * @param labelText - Label text
 * @param value - Input value
 * @param onChange - Change handler
 * @param placeholder - Input placeholder
 * @param labelStyle - Custom style for label
 * @param inputStyle - Custom style for input
 * @param labelClassName - Custom class for label
 * @param inputClassName - Custom class for input
 * @param inputType - Input type (e.g. text, password)
 * @param containerStyle - Custom style for container
 * @param containerClassName - Custom class for container
 * @param required - Required flag
 * @param showClear - Show clear button
 */
export interface TextfieldWithLabelProps {
  labelText: string;
  value?: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  labelStyle?: React.CSSProperties;
  inputStyle?: React.CSSProperties;
  labelClassName?: string;
  inputClassName?: string;
  inputType?: string;
  containerStyle?: React.CSSProperties;
  containerClassName?: string;
  required?: boolean;
  showClear?: boolean;
}

/**
 * Molecule: TextfieldWithLabel
 * Combines a Label and a Textfield for accessible, labeled input.
 */
export const TextfieldWithLabel: React.FC<TextfieldWithLabelProps> = ({
  labelText,
  value,
  onChange,
  placeholder,
  labelStyle,
  labelClassName,
  inputStyle,
  inputClassName,
  inputType,
  containerStyle,
  containerClassName,
  required,
  showClear,
}) => {
  return (
    <Container
      className={`d-flex flex-col gap-xs ${containerClassName}`}
      style={{ ...containerStyle }}
    >
      <Label
        className={`text-foreground font-size-md font-weight-700 ${labelClassName}`}
        style={{ ...labelStyle }}
      >
        {labelText}
        {required && <span className="text-red ml-sm">*</span>}
      </Label>
      <Textfield
        value={value}
        onChange={onChange}
        inputType={inputType}
        placeholder={placeholder}
        className={inputClassName}
        style={inputStyle}
        required={required}
        showClear={showClear}
      />
    </Container>
  );
};
