import React from "react";
import { Label, ClickableLink, Container } from "../atoms/";

/**
 * Props for LabelWithLink
 * @param label - Text for the label
 * @param linkText - Text for the link
 * @param linkUrl - URL for the link
 * @param target - Link target attribute
 * @param rel - Link rel attribute
 * @param style - Custom style for container
 * @param labelStyle - Custom style for label
 * @param linkStyle - Custom style for link
 */
export interface LabelWithLinkProps {
  label: string;
  linkText: string;
  linkUrl: string;
  target?: string;
  rel?: string;
  style?: React.CSSProperties;
  labelStyle?: React.CSSProperties;
  linkStyle?: React.CSSProperties;
}

/**
 * Molecule: LabelWithLink
 * Displays a label with a clickable link.
 */
export const LabelWithLink: React.FC<LabelWithLinkProps> = ({
  label,
  linkText,
  linkUrl,
  style,
  target,
  rel,
  labelStyle,
  linkStyle,
}) => {
  return (
    <Container
      className="text-nav-accent-dim font-size-md text-center"
      style={{ ...style }}
    >
      <Label style={labelStyle}>{label}</Label>
      <ClickableLink
        text={linkText}
        url={linkUrl}
        className="pl-xs text-nav-accent-dim font-weight-600"
        style={{ ...linkStyle }}
        target={target}
        rel={rel}
      />
    </Container>
  );
};
