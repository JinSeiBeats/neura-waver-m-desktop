import React from "react";
import { Checkbox, Label, Container } from "../atoms/";

/**
 * Props for SingleCheckboxSelection
 * @param entries - List of entry labels
 * @param selectedIndex - Index of selected entry (or null)
 * @param onChange - Handler for selection change
 * @param style - Custom style for container
 * @param className - Custom class for container
 * @param entryStyle - Custom style for each entry
 * @param checkboxStyle - Custom style for checkbox
 * @param labelStyle - Custom style for label
 */
export interface SingleCheckboxSelectionProps {
  entries: string[];
  selectedIndex: number | null;
  onChange: (index: number | null) => void;
  style?: React.CSSProperties;
  className?: string;
  entryStyle?: React.CSSProperties;
  checkboxStyle?: React.CSSProperties;
  labelStyle?: React.CSSProperties;
}

/**
 * Molecule: SingleCheckboxSelection
 * Displays a list of text entries, each with a checkbox at the beginning. Only one can be selected at a time.
 * The entire component has a 1px border.
 */
export const SingleCheckboxSelection: React.FC<
  SingleCheckboxSelectionProps
> = ({
  entries,
  selectedIndex,
  onChange,
  style,
  className,
  entryStyle,
  checkboxStyle,
  labelStyle,
}) => {
  return (
    <Container
      className={`d-flex flex-col gap-md bg-card ${className}`}
      style={{
        ...style,
      }}
    >
      {entries.map((entry, idx) => (
        <label
          key={idx}
          className="flex items-center gap-md cursor-pointer p-md bg-card border-radius-xxl box-shadow-lg transition-all-2"
          style={{
            background: selectedIndex === idx ? "#F9F7F2" : "#fff",
            border:
              selectedIndex === idx ? "2px solid #FF899B" : "1px solid #E0E0E0",
            ...entryStyle,
          }}
        >
          <Checkbox
            checked={selectedIndex === idx}
            onChange={(checked) => {
              onChange(checked ? idx : null);
            }}
            style={checkboxStyle}
          />
          <Label
            className="text-foreground font-size-md"
            style={{ ...labelStyle }}
          >
            {entry}
          </Label>
        </label>
      ))}
    </Container>
  );
};
