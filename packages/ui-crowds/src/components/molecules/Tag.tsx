import React from "react";
import { Icon, Label } from "../atoms/";

/**
 * Props for Tag
 * @param text - Tag text content
 * @param icon - Icon element to display alongside text
 * @param style - Custom style for the tag container
 * @param textStyle - Custom style for the text
 * @param iconStyle - Custom style for the icon
 * @param className - Custom class for the tag container
 * @param textClassName - Custom class for the text
 * @param iconClassName - Custom class for the icon
 */
export interface TagProps {
  text: string;
  icon?: React.ReactElement;
  style?: React.CSSProperties;
  textStyle?: React.CSSProperties;
  iconStyle?: React.CSSProperties;
  className?: string;
  textClassName?: string;
  iconClassName?: string;
  key?: string;
}

/**
 * Molecule: Tag
 * A tag component displaying text with an optional icon, designed to match Figma specifications.
 * Features: 8px padding, 4px border radius, centered row layout with 8px gap, gray border and text.
 */
export const Tag: React.FC<TagProps> = ({
  text,
  icon,
  style = {},
  textStyle = {},
  iconStyle = {},
  className = "",
  textClassName = "",
  iconClassName = "",
  key,
}) => {
  const defaultStyle: React.CSSProperties = {
    display: "flex",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    width: "fit-content",
    height: "fit-content",
    ...style,
  };

  const defaultTextStyle: React.CSSProperties = {
    fontFamily: "Instrument Sans",
    fontWeight: 400,
    lineHeight: "1em",
    letterSpacing: "-1%",
    margin: 0,
    ...textStyle,
  };

  const defaultIconStyle: React.CSSProperties = {
    width: "16px",
    height: "16px",
    ...iconStyle,
  };

  return (
    <div
      style={defaultStyle}
      className={`d-flex justify-center items-center gap-xs p-xs border-muted text-foreground font-size-sm border-radius-md ${className}`}
    >
      {icon && (
        <Icon icon={icon} style={defaultIconStyle} className={iconClassName} />
      )}
      <Label style={defaultTextStyle} className={textClassName}>
        {text}
      </Label>
    </div>
  );
};
