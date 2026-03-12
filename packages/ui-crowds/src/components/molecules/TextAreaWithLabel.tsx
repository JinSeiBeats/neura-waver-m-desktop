import React from "react";
import { TextArea, Label, Container } from "../atoms/";

/**
 * Props for TextAreaWithLabel
 * @param labelText - Label text
 * @param value - TextArea value
 * @param onChange - Change handler
 * @param placeholder - TextArea placeholder
 * @param labelStyle - Custom style for label
 * @param textAreaStyle - Custom style for textarea
 * @param labelClassName - Custom class for label
 * @param textAreaClassName - Custom class for textarea
 * @param containerStyle - Custom style for container
 * @param containerClassName - Custom class for container
 * @param required - Required flag
 * @param maxLength - Max character count
 * @param rows - Number of rows
 * @param showCount - Show character count
 */
export interface TextAreaWithLabelProps {
  labelText: string;
  value?: string;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  placeholder?: string;
  labelStyle?: React.CSSProperties;
  textAreaStyle?: React.CSSProperties;
  labelClassName?: string;
  textAreaClassName?: string;
  containerStyle?: React.CSSProperties;
  containerClassName?: string;
  required?: boolean;
  maxLength?: number;
  minLength?: number;
  rows?: number;
  showCount?: boolean;
}

/**
 * Molecule: TextAreaWithLabel
 * Combines a Label and a TextArea for accessible, labeled textarea input.
 */
export const TextAreaWithLabel: React.FC<TextAreaWithLabelProps> = ({
  labelText,
  value,
  onChange,
  placeholder,
  labelStyle,
  labelClassName,
  textAreaStyle,
  textAreaClassName,
  containerStyle,
  containerClassName,
  required,
  maxLength,
  minLength,
  rows,
  showCount,
}) => {
  return (
    <Container
      className={`d-flex flex-col gap-xs ${containerClassName}`}
      style={{ ...containerStyle }}
    >
      <Label className={`${labelClassName}`} style={{ ...labelStyle }}>
        {labelText}
        {required && <span className="text-red ml-sm">*</span>}
      </Label>
      <TextArea
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={textAreaClassName}
        style={textAreaStyle}
        maxLength={maxLength}
        minLength={minLength}
        rows={rows}
        showCount={showCount}
      />
    </Container>
  );
};
