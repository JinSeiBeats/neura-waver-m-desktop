import React, { forwardRef } from "react";
import clsx from "clsx";

export interface ScrollableContainerProps {
  children: React.ReactNode;
  className?: string;
  variant?:
    | "default"
    | "futuristic"
    | "futuristic-thin"
    | "futuristic-glow"
    | "hide";
  maxHeight?: string;
  height?: string;
  style?: React.CSSProperties;
  onScroll?: (event: React.UIEvent<HTMLDivElement>) => void;
}

export const ScrollableContainer = forwardRef<
  HTMLDivElement,
  ScrollableContainerProps
>(
  (
    {
      children,
      className = "",
      variant = "futuristic",
      maxHeight,
      height,
      style = {},
      onScroll,
      ...props
    },
    ref,
  ) => {
    const scrollbarClass = {
      default: "custom-scrollbar",
      futuristic: "scrollbar-futuristic",
      "futuristic-thin": "scrollbar-futuristic-thin",
      "futuristic-glow": "scrollbar-futuristic-glow",
      hide: "scrollbar-hide",
    }[variant];

    const containerStyle: React.CSSProperties = {
      ...style,
      overflowY: "auto",
      overflowX: "hidden",
      ...(maxHeight && { maxHeight }),
      ...(height && { height }),
    };

    return (
      <div
        ref={ref}
        className={clsx(scrollbarClass, className)}
        style={containerStyle}
        onScroll={onScroll}
        {...props}
      >
        {children}
      </div>
    );
  },
);

ScrollableContainer.displayName = "ScrollableContainer";
