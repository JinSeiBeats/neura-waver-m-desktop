import React from "react";

/**
 * Props for TextList
 * @param items - Array of text items to display
 * @param style - Custom style for the list container
 * @param className - Custom class for the list container
 * @param itemClassName - Custom class for each list item
 * @param listType - Type of list ('ul' for unordered, 'ol' for ordered)
 * @param children - Custom content (overrides items)
 * @param forceBullets - Force bullets to show even with aggressive CSS resets
 */
export interface TextListProps {
  items?: string[];
  style?: React.CSSProperties;
  className?: string;
  itemClassName?: string;
  listType?: "ul" | "ol";
  children?: React.ReactNode;
  forceBullets?: boolean;
}

/**
 * Atom: TextList
 * Renders a list of text items with customizable styling.
 * Supports both unordered (ul) and ordered (ol) lists.
 * Uses CSS classes from globals.css for consistent styling.
 * Set forceBullets=true to override aggressive CSS resets.
 */
export const TextList: React.FC<TextListProps> = ({
  items = [],
  style = {},
  className = "",
  itemClassName = "",
  listType = "ul",
  children,
  forceBullets = false,
}) => {
  const ListComponent = listType;

  // Generate CSS class names based on props
  const listTypeClass = `text-list-${listType}`;
  const baseClass = forceBullets ? "text-list-forced" : "text-list-default";
  const combinedClassName = `${baseClass} ${listTypeClass} ${className}`.trim();

  return (
    <ListComponent style={style} className={combinedClassName}>
      {children
        ? children
        : items.map((item, index) => (
            <li key={index} className={itemClassName}>
              {item}
            </li>
          ))}
    </ListComponent>
  );
};
