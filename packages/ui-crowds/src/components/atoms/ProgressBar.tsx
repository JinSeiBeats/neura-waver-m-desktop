import React from "react";

/**
 * Props for ProgressBar
 * @param percentage - Progress (0-100)
 * @param style - Custom style for outer bar
 * @param barStyle - Custom style for inner bar
 * @param className - Custom class for outer bar
 */
export interface ProgressBarProps {
  percentage: number;
  style?: React.CSSProperties;
  barStyle?: React.CSSProperties;
  className?: string;
  barClassName?: string;
}

/**
 * Atom: ProgressBar
 * Displays a horizontal progress bar with customizable percentage and style.
 */
export const ProgressBar: React.FC<ProgressBarProps> = ({
  percentage,
  style = {},
  barStyle = {},
  className = "",
  barClassName = "",
}) => {
  // Clamp percentage between 0 and 100
  const safePercentage = Math.max(0, Math.min(percentage, 100));
  return (
    <div
      className={`overflow-hidden ${className}`}
      style={{
        ...style,
      }}
    >
      {/* Inner bar shows progress */}
      <div
        className={`text-primary overflow-hidden  ${barClassName}`}
        style={{
          width: `${safePercentage}%`,
          ...barStyle,
        }}
      />
    </div>
  );
};
