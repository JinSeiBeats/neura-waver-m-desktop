"use client";

import { useState, useEffect } from "react";
import Image, { type ImageProps } from "next/image";

type SafeImageProps = Omit<ImageProps, "onError" | "placeholder"> & {
  fallback?: string;
  placeholder?: string;
};

function isSvg(s: string | ImageProps["src"]): boolean {
  return typeof s === "string" && s.endsWith(".svg");
}

function stripLocalQuery(s: string | ImageProps["src"]): string | ImageProps["src"] {
  if (typeof s === "string" && s.startsWith("/") && s.includes("?")) {
    return s.split("?")[0];
  }
  return s;
}

export function SafeImage({ fallback, placeholder = "/placeholder.svg", src, unoptimized, ...props }: SafeImageProps) {
  const effectiveFallback = fallback ?? placeholder;
  const cleanSrc = stripLocalQuery(src);
  const [imgSrc, setImgSrc] = useState(cleanSrc);
  const [errored, setErrored] = useState(false);

  useEffect(() => {
    setImgSrc(stripLocalQuery(src));
    setErrored(false);
  }, [src]);

  return (
    <Image
      {...props}
      src={imgSrc}
      onError={() => {
        if (!errored) {
          setImgSrc(effectiveFallback);
          setErrored(true);
        }
      }}
      unoptimized={unoptimized || errored || isSvg(imgSrc)}
    />
  );
}
