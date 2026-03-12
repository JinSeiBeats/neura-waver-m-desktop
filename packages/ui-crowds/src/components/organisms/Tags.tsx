import React from "react";
import { Tag } from "../molecules/";
import { Label, Container } from "../atoms/";

/**
 * Tag data interface
 * @param text - Tag text content
 * @param icon - Optional icon element
 */
export interface TagData {
  text: string;
  icon?: React.ReactElement;
}

/**
 * Props for Tags organism
 * @param label - Label text displayed above the tags
 * @param tags - Array of tag data objects
 * @param labelStyle - Custom style for the label
 * @param containerStyle - Custom style for the tags container
 * @param tagStyle - Custom style applied to all tags
 * @param labelClassName - Custom class for the label
 * @param containerClassName - Custom class for the tags container
 * @param tagClassName - Custom class applied to all tags
 * @param maxWidth - Maximum width for the container (defaults to 388px from Figma)
 */
export interface TagsProps {
  label: string;
  tags: TagData[];
  labelStyle?: React.CSSProperties;
  containerStyle?: React.CSSProperties;
  tagStyle?: React.CSSProperties;
  labelClassName?: string;
  containerClassName?: string;
  tagClassName?: string;
  textClassName?: string;
  textStyle?: React.CSSProperties;
  iconClassName?: string;
  iconStyle?: React.CSSProperties;
  className?: string;
  maxWidth?: string | number;
}

/**
 * Organism: Tags
 * Displays a labeled collection of tags in a flex-wrap layout matching Figma specifications.
 * Features: Label at top, 4px gap between tags, 388px max width, responsive wrapping.
 */
export const Tags: React.FC<TagsProps> = ({
  label,
  tags,
  labelStyle = {},
  containerStyle = {},
  tagStyle = {},
  labelClassName = "",
  containerClassName = "",
  tagClassName = "",
  textClassName = "",
  textStyle = {},
  iconClassName = "",
  iconStyle = {},
  className = "",
  maxWidth = "",
}) => {
  const defaultLabelStyle: React.CSSProperties = {
    marginBottom: "8px",
    ...labelStyle,
  };

  const defaultContainerStyle: React.CSSProperties = {
    display: "flex",
    flexDirection: "row",
    flexWrap: "wrap",
    width: "100%",
    maxWidth: typeof maxWidth === "number" ? `${maxWidth}px` : maxWidth,
    ...containerStyle,
  };

  if (tags.length === 0) {
    return (
      <Container className={className}>
        <Label style={defaultLabelStyle} className={labelClassName}>
          {label}
        </Label>
        <Container
          style={defaultContainerStyle}
          className={`gap-sm ${containerClassName}`}
        >
          <span className="text-nav-accent-dim font-size-sm">
            No tags available
          </span>
        </Container>
      </Container>
    );
  }

  return (
    <Container className={className}>
      <Label style={defaultLabelStyle} className={labelClassName}>
        {label}
      </Label>
      <Container
        style={defaultContainerStyle}
        className={`gap-sm ${containerClassName}`}
      >
        {tags.map((tag, index) => (
          <Tag
            key={index.toString()}
            text={tag.text}
            icon={tag.icon}
            style={tagStyle}
            className={tagClassName}
            iconClassName={iconClassName}
            iconStyle={iconStyle}
            textClassName={textClassName}
            textStyle={textStyle}
          />
        ))}
      </Container>
    </Container>
  );
};
