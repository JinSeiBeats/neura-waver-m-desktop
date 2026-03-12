import React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/utils";

// Base styles applied to all button variants
const baseStyles =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0";

const buttonVariants = cva(baseStyles, {
  variants: {
    variant: {
      default:
        "bg-primary text-white shadow hover:bg-primary/90 hover:scale-[1.02] active:scale-[0.98]",
      destructive:
        "bg-destructive text-white shadow-sm hover:bg-destructive/90 hover:scale-[1.02] active:scale-[0.98]",
      outline:
        "border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground hover:scale-[1.02] active:scale-[0.98]",
      secondary:
        "bg-secondary text-white shadow-sm hover:bg-secondary/80 hover:scale-[1.02] active:scale-[0.98]",
      ghost:
        "hover:bg-accent hover:text-accent-foreground hover:scale-[1.02] active:scale-[0.98]",
      link: "text-primary underline-offset-4 hover:underline",
      primary:
        "bg-primary text-white shadow hover:bg-primary/90 hover:scale-[1.02] hover:shadow-md active:scale-[0.98]",
      gradient:
        "bg-gradient-to-r from-pink-500 to-blue-500 hover:from-pink-600 hover:to-blue-600 text-white shadow-md hover:scale-[1.02] active:scale-[0.98]",
      // Animated gradient button (requires gradient-cta-animated CSS class)
      "gradient-animated":
        "gradient-cta-animated text-white shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98]",
      // Glass morphism button (requires glass-primary CSS class)
      glass: "glass-primary text-foreground hover:bg-primary/10 border",
      // Outline with glow effect (requires hover-border-glow CSS class)
      "outline-glow":
        "border-2 border-primary/50 bg-transparent text-foreground hover:border-primary hover-border-glow",
      // Theme accent colored button
      accent:
        "bg-[hsl(var(--theme-accent-h)_var(--theme-accent-s)_var(--theme-accent-l))] text-white shadow hover:opacity-90 hover:scale-[1.02] active:scale-[0.98]",
      unstyled: "",
    },
    size: {
      default: "h-9 px-4 py-2",
      sm: "h-8 rounded-md px-3 text-xs",
      lg: "h-10 rounded-md px-8",
      xl: "h-12 rounded-lg px-10 text-base",
      icon: "h-9 w-9",
      none: "",
    },
  },
  defaultVariants: {
    variant: "default",
    size: "default",
  },
});

/**
 * Props for CustomButton
 * @param children - Button content
 * @param onClick - Click handler
 * @param style - Custom style
 * @param disabled - Disabled state
 * @param className - Custom class
 * @param variant - Button variant style
 * @param size - Button size
 * @param asChild - Render as child component (for composition with Link, etc.)
 */
export interface CustomButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  children: React.ReactNode;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  style?: React.CSSProperties;
  asChild?: boolean;
}

/**
 * Atom: CustomButton
 * Customizable button with text, color, and click handler.
 * Uses shadcn/ui button variants for consistent styling.
 * Supports asChild for composition with Link or other components.
 */
export const CustomButton = React.forwardRef<
  HTMLButtonElement,
  CustomButtonProps
>(
  (
    {
      children,
      onClick,
      style,
      disabled,
      className,
      variant,
      size,
      asChild = false,
      ...props
    },
    ref,
  ) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        ref={ref}
        type={asChild ? undefined : "button"}
        onClick={onClick}
        className={cn(buttonVariants({ variant, size, className }))}
        style={style}
        disabled={disabled}
        {...props}
      >
        {children}
      </Comp>
    );
  },
);

CustomButton.displayName = "CustomButton";

// Also export buttonVariants for external use
export { buttonVariants };
