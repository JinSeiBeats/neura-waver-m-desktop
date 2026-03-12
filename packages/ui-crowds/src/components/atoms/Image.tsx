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
  // Debug log
  console.log("[Image Atom] Rendering:", { src, alt, className, style });

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      style={style}
      onError={(e) => {
        console.error("[Image Atom] Failed to load:", src);
        console.error("[Image Atom] Error event:", e);
      }}
      onLoad={() => console.log("[Image Atom] Successfully loaded:", src)}
      {...rest}
    />
  );
};
