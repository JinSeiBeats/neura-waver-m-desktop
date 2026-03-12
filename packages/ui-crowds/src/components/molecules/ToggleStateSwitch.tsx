"use client";
import React from "react";
import { TextButton, Container } from "../atoms/";

/**
 * Props for ToggleStateSwitch
 * @param options - Array of option labels for the toggle states
 * @param defaultSelected - Default selected index (0-based)
 * @param onToggle - Handler for toggle change, receives the selected index and value
 * @param style - Custom style for switch container
 * @param className - Custom class for switch container
 * @param thumbClassName - Custom class for the animated thumb element
 * @param buttonClassName - Custom class for individual button elements
 * @param selectedButtonClassName - Custom class for the selected button state
 * @param unselectedButtonClassName - Custom class for the unselected button state
 */
export interface ToggleStateSwitchProps {
  options: string[];
  defaultSelected?: number;
  onToggle?: (selectedIndex: number, selectedValue: string) => void;
  style?: React.CSSProperties;
  className?: string;
  thumbClassName?: string;
  buttonClassName?: string;
  selectedButtonClassName?: string;
  unselectedButtonClassName?: string;
}

/**
 * Molecule: ToggleStateSwitch
 * Multi-state toggle switch with customizable labels.
 */
export const ToggleStateSwitch: React.FC<ToggleStateSwitchProps> = ({
  options,
  defaultSelected = 0,
  onToggle = () => {},
  style,
  className,
  thumbClassName,
  buttonClassName,
  selectedButtonClassName,
  unselectedButtonClassName,
}) => {
  // Validate props
  if (!options || options.length === 0) {
    throw new Error("ToggleStateSwitch requires at least one option");
  }

  const validDefaultSelected = Math.max(
    0,
    Math.min(defaultSelected, options.length - 1),
  );

  // State for selected index
  const [selectedIndex, setSelectedIndex] =
    React.useState<number>(validDefaultSelected);

  // Handle toggle between options
  const handleToggle = (index: number) => {
    setSelectedIndex(index);
    onToggle?.(index, options[index]);
  };

  // Use only provided classNames - no default styling
  const containerClasses = className || "";
  const thumbClasses = thumbClassName || "";
  const buttonClasses = buttonClassName || "";
  const selectedClasses = selectedButtonClassName || "";
  const unselectedClasses = unselectedButtonClassName || "";

  // Animation: thumb slides under selected button
  const thumbStyle: React.CSSProperties = {
    top: 4,
    left: `calc(${(selectedIndex * 100) / options.length}% + 4px)`,
    width: `calc(${100 / options.length}% - 6px)`,
    height: "calc(100% - 8px)",
    transition: "left 0.2s cubic-bezier(0.4,0,0.2,1)",
  };

  return (
    <Container className={containerClasses} style={style}>
      {/* Animated thumb */}
      <Container style={thumbStyle} className={thumbClasses} />

      {/* Render options dynamically */}
      {options.map((option, index) => (
        <TextButton
          text={option}
          onClick={() => handleToggle(index)}
          className={`${buttonClasses} ${selectedIndex === index ? selectedClasses : unselectedClasses}`}
        />
      ))}
    </Container>
  );
};
