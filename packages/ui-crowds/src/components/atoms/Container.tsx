import React from "react";

/**
 * Props for Container
 * @param style - Custom style
 * @param className - Custom class
 * @param children - Content inside container
 * @param as - Element type to render (default: div)
 * @param ref - Forwarded ref
 */
export interface ContainerProps extends React.HTMLAttributes<HTMLElement> {
  style?: React.CSSProperties;
  className?: string;
  children?: React.ReactNode;
  as?: React.ElementType;
  ref?: React.RefObject<HTMLElement>;
}

/**
 * Atom: Container
 * Simple container with customizable style, className, and element type.
 * Supports forwarding refs.
 */
export const Container = React.forwardRef<HTMLElement, ContainerProps>(
  (
    { style = {}, className = "", children, as: Component = "div", ...rest },
    ref,
  ) => {
    return (
      // Render as specified element, default is div
      <Component ref={ref} style={style} className={className} {...rest}>
        {children}
      </Component>
    );
  },
);
Container.displayName = "Container";
