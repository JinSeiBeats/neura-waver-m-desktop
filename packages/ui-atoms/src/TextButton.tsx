import React from "react";

/**
 * Props for TextButton
 * @param text - Button text
 * @param onClick - Click handler
 * @param style - Custom style
 * @param disabled - Disabled state
 * @param className - Custom class
 */
export interface TextButtonProps {
  text: string;
  onClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
  style?: React.CSSProperties;
  disabled?: boolean;
  className?: string;
}

/**
 * Atom: TextButton
 * Customizable button with text, color, and click handler.
 */
export const TextButton: React.FC<TextButtonProps> = ({
  text,
  onClick,
  style,
  disabled,
  className,
}) => {
  // Style overrides when disabled
  const disabledStyle: React.CSSProperties = disabled
    ? {
        background: "#e0e0e0",
        color: "#a0a0a0",
        cursor: "not-allowed",
        opacity: 0.7,
      }
    : {};
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        ...style,
        ...disabledStyle,
      }}
      disabled={disabled}
      className={className}
    >
      {text}
    </button>
  );
};
