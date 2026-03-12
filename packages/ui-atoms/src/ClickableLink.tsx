import React from "react";

/**
 * Props for ClickableLink
 * @param text - Link text
 * @param url - Href for the link
 * @param style - Custom style
 * @param target - Target attribute (default: _blank)
 * @param rel - Rel attribute (default: noopener noreferrer)
 * @param className - Custom class
 * @param onClick - Click handler
 */
export interface ClickableLinkProps {
  text: string;
  url: string;
  style?: React.CSSProperties;
  target?: string;
  rel?: string;
  className?: string;
  onClick?: React.MouseEventHandler<HTMLAnchorElement>;
}

/**
 * Atom: ClickableLink
 * Simple clickable link with customizable text and style.
 */
export const ClickableLink: React.FC<ClickableLinkProps> = ({
  text,
  url,
  style = {},
  className,
  onClick,
  target = "_blank",
  rel = "noopener noreferrer",
}) => {
  return (
    <a
      href={url}
      target={target}
      rel={rel}
      className={`${className}`}
      style={{ ...style }}
      onClick={onClick}
    >
      {text}
    </a>
  );
};
