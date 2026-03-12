import React from "react";
import { Icon, IconProps, Label, Container } from "../atoms/";
import { cn } from "../../lib/utils";

/**
 * Entry for MultSelection
 * @param icon - Optional icon for the entry
 * @param text - Entry label
 */
export interface MultSelectionEntry {
  icon?: IconProps["icon"];
  text: string;
}

/**
 * Props for MultSelection
 * @param entries - List of entries to display
 * @param selectedIndices - Indices of selected entries
 * @param onChange - Handler for selection change
 * @param maxSelections - Maximum number of selections
 * @param style - Custom style for grid
 * @param pillStyle - Custom style for each pill
 * @param iconStyle - Custom style for icon
 * @param labelStyle - Custom style for label
 * @param className - Custom class for grid
 * @param pillClassName - Custom class for pill
 * @param iconClassName - Custom class for icon
 * @param labelClassName - Custom class for label
 * @param columns - Number of columns in grid
 */
export interface MultSelectionProps {
  entries: MultSelectionEntry[];
  selectedIndices: number[];
  onChange: (selected: number[]) => void;
  maxSelections?: number;
  style?: React.CSSProperties;
  pillStyle?: React.CSSProperties;
  iconStyle?: React.CSSProperties;
  labelStyle?: React.CSSProperties;
  className?: string;
  pillClassName?: string;
  iconClassName?: string;
  labelClassName?: string;
  columns?: number;
}

/**
 * Molecule: MultSelection
 * Displays a list of pill-like entries, each with an optional icon and label. Allows multiple selections up to a configurable maximum.
 * Selected pills have a green background, unselected are white. Pills are toggled by clicking, and further selection is disabled if max is reached.
 * The number of columns in the grid can be set via the 'columns' prop.
 */
export const MultSelection: React.FC<MultSelectionProps> = ({
  entries,
  selectedIndices,
  onChange,
  maxSelections = entries.length,
  style,
  pillStyle,
  iconStyle,
  labelStyle,
  className = "",
  pillClassName = "",
  iconClassName = "",
  labelClassName = "",
  columns = 3,
}) => {
  // Check if entry is selected
  const isSelected = (idx: number) => selectedIndices.includes(idx);
  // Check if more selections are allowed
  const canSelectMore = selectedIndices.length < maxSelections;

  // Toggle selection for an entry
  const handleToggle = (idx: number) => {
    if (isSelected(idx)) {
      onChange(selectedIndices.filter((i) => i !== idx));
    } else if (canSelectMore) {
      onChange([...selectedIndices, idx]);
    }
  };

  return (
    <Container
      className={`d-grid gap-md items-stretch justify-items-stretch ${className}`}
      style={{
        gridTemplateColumns: `repeat(${columns}, 1fr)`,
        ...style,
      }}
    >
      {entries.map((entry, idx) => {
        const selected = isSelected(idx);
        const disabled = !selected && !canSelectMore;
        const hasIcon = !!entry.icon;
        return (
          <button
            key={idx}
            type="button"
            className={
              cn(
                hasIcon
                  ? "flex items-center gap-2 px-4 rounded-full border transition-colors shadow-sm w-full h-full"
                  : "flex justify-center items-center px-4 rounded-full border transition-colors shadow-sm w-full h-full",
                selected
                  ? "border-emerald-400 text-foreground"
                  : "bg-background border-border text-nav-accent-dim",
                disabled && "opacity-50 cursor-not-allowed",
                pillClassName,
              ) +
              "h-100 font-weight-500 text-foreground font-size-md text-center p-sm box-shadow-lg transition-all-2"
            }
            style={{
              background: selected ? "var(--color-pink)" : undefined,
              ...pillStyle,
            }}
            onClick={() => handleToggle(idx)}
            disabled={disabled}
            aria-pressed={selected}
          >
            {hasIcon && (
              <Icon
                icon={entry.icon!}
                style={iconStyle}
                className={`${iconClassName} ${selected ? "text-white" : "text-nav-accent-dim"}`}
              />
            )}
            <Label
              className={`${labelClassName} font-size-md text-center whitespace-normal overflow-hidden text-ellipsis ${selected ? "text-white" : "text-nav-accent-dim"}`}
              style={labelStyle}
            >
              {entry.text}
            </Label>
          </button>
        );
      })}
    </Container>
  );
};
