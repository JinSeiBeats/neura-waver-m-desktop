import React from "react";

export interface ImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Atom: Image
 * A simple, reusable image component for consistent usage across the UI.
 */
export const Image: React.FC<ImageProps> = ({
  src,
  alt,
  className = "",
  style,
  ...rest
}) => {
  return (
    <img
      src={src}
      alt={alt}
      className={className}
      style={style}
      {...rest}
    />
  );
};
