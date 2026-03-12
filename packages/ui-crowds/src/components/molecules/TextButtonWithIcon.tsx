import React from "react";
import { CustomButton, Icon, Label } from "../atoms/";

/**
 * Props for TextButtonWithIcon
 * @param text - Button text
 * @param icon - Icon element
 * @param onClick - Click handler
 * @param style - Custom style for button
 * @param textStyle - Custom style for text
 * @param disabled - Disabled state
 * @param iconPosition - Icon position: left, right, or center
 * @param className - Custom class for button
 * @param textClassName - Custom class for text
 */
export interface TextButtonWithIconProps {
  text: string;
  icon: React.ReactElement;
  onClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
  style?: React.CSSProperties;
  textStyle?: React.CSSProperties;
  disabled?: boolean;
  iconPosition?: "left" | "right" | "center";
  className?: string;
  textClassName?: string;
}

/**
 * Molecule: TextButtonWithIcon
 * A button with text and an icon, supporting icon on left, right, or center.
 * Updated to match the provided screenshot: light gray background, bold black text, right-aligned icon inside a white, bordered, rounded square, and proper spacing/alignment.
 */
export const TextButtonWithIcon: React.FC<TextButtonWithIconProps> = ({
  text,
  icon,
  onClick,
  style,
  textStyle,
  disabled = false,
  iconPosition = "left",
  className = "",
  textClassName = "",
}) => {
  return (
    <CustomButton
      onClick={onClick}
      style={{ ...style }}
      disabled={disabled}
      className={`${className} d-flex align-items-center bg-muted border-none border-radius-xl gap-xs`}
    >
      {/* Render icon in specified position */}
      {iconPosition === "left" && (
        <Icon
          icon={icon}
          className="flex-shrink-0 flex items-center justify-start"
        />
      )}
      <Label
        className={`font-weight-500 font-size-md text-foreground ${textClassName}`}
        style={{ ...textStyle }}
      >
        {text}
      </Label>
      {iconPosition === "right" && (
        <Icon
          icon={icon}
          className="flex-shrink-0 flex items-center justify-end"
        />
      )}
      {iconPosition === "center" && (
        <Icon
          icon={icon}
          className="flex-shrink-0 flex items-center justify-center"
        />
      )}
    </CustomButton>
  );
};
