import React from "react";

/**
 * Props for Checkbox
 * @param checked - Checked state
 * @param onChange - Change handler (returns checked state)
 * @param onCheckedChange - Alias for onChange (shadcn compatibility)
 * @param style - Custom style
 * @param id - Optional id for input
 */
export interface CheckboxProps {
  checked: boolean;
  onChange?: (checked: boolean) => void;
  onCheckedChange?: (checked: boolean) => void;
  style?: React.CSSProperties;
  id?: string;
}

/**
 * Atom: Checkbox
 * Simple checkbox with customizable style.
 */
export const Checkbox: React.FC<CheckboxProps> = ({
  checked,
  onChange,
  onCheckedChange,
  style = {},
  id,
}) => {
  // Support both onChange and onCheckedChange (shadcn compatibility)
  const handleChange = onChange || onCheckedChange;
  // Base style for the checkbox
  const baseStyle: React.CSSProperties = {
    marginRight: 8,
    width: 20,
    height: 20,
    borderRadius: "50%",
    border: "2px solid hsl(var(--border))",
    appearance: "none",
    WebkitAppearance: "none",
    outline: "none",
    cursor: "pointer",
    background: "hsl(var(--background))",
    transition: "border 0.2s, box-shadow 0.2s",
    accentColor: "var(--primary)",
    ...style,
  };
  // Style overrides when checked
  const checkedStyle: React.CSSProperties = checked
    ? {
        border: "2px solid var(--primary)",
        background: "var(--primary)",
        boxShadow:
          "0 0 0 2px color-mix(in srgb, var(--primary) 13%, transparent)",
        position: "relative",
      }
    : {};
  return (
    <span
      className="position-relative d-inline-block"
      style={{ width: 20, height: 20 }}
    >
      <input
        type="checkbox"
        id={id}
        checked={checked}
        onChange={(e) => {
          // Pass checked state to parent
          handleChange?.(e.target.checked);
        }}
        style={{ ...baseStyle, ...checkedStyle }}
      />
      {/* Custom checkmark for checked state */}
      {checked && (
        <span
          className="position-absolute d-block bg-card pointer-events-none border-radius-full"
          style={{
            left: "50%",
            top: "50%",
            transform: "translate(-50%, -50%)",
            width: 8,
            height: 8,
          }}
        />
      )}
    </span>
  );
};
