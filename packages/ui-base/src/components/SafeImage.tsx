"use client";

import { useState, useEffect } from "react";

/**
 * Props for SafeImage. Accepts all standard <img> attributes plus:
 * - `fallback`: URL to show when the primary `src` fails to load.
 *
 * This is a framework-agnostic version that renders a plain <img>.
 * Consuming repos that use Next.js Image can wrap this or import the
 * Next.js-specific variant from their own code.
 */
export interface SafeImageProps
  extends React.ImgHTMLAttributes<HTMLImageElement> {
  fallback?: string;
}

function isSvg(s: string | undefined): boolean {
  return typeof s === "string" && s.endsWith(".svg");
}

function stripLocalQuery(s: string | undefined): string | undefined {
  if (typeof s === "string" && s.startsWith("/") && s.includes("?")) {
    return s.split("?")[0];
  }
  return s;
}

export function SafeImage({
  fallback = "/placeholder.svg",
  src,
  alt = "",
  ...props
}: SafeImageProps) {
  const cleanSrc = stripLocalQuery(src);
  const [imgSrc, setImgSrc] = useState(cleanSrc);
  const [errored, setErrored] = useState(false);

  useEffect(() => {
    setImgSrc(stripLocalQuery(src));
    setErrored(false);
  }, [src]);

  return (
    <img
      {...props}
      src={imgSrc}
      alt={alt}
      onError={() => {
        if (!errored) {
          setImgSrc(fallback);
          setErrored(true);
        }
      }}
    />
  );
}
