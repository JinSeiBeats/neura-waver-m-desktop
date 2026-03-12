import React from "react";
import { IconButton, Container, Label } from "../atoms/";
import { X } from "lucide-react";
import { cn } from "../..";

/**
 * Props for Popup
 * @param title - Title text displayed at the top of the popup
 * @param children - Content to display inside the popup
 * @param onClose - Callback function when close button is clicked
 * @param style - Custom style for the popup container
 * @param className - Custom class for the popup container
 * @param titleStyle - Custom style for the title
 * @param titleClassName - Custom class for the title
 * @param contentStyle - Custom style for the content area
 * @param contentClassName - Custom class for the content area
 * @param closeButtonStyle - Custom style for the close button
 * @param closeButtonClassName - Custom class for the close button
 * @param overlay - Whether to show background overlay (default: true)
 * @param overlayStyle - Custom style for the overlay
 * @param overlayClassName - Custom class for the overlay
 */
export interface PopupProps {
  title: string;
  children: React.ReactNode;
  onClose: () => void;
  style?: React.CSSProperties;
  className?: string;
  titleStyle?: React.CSSProperties;
  titleClassName?: string;
  contentStyle?: React.CSSProperties;
  contentClassName?: string;
  closeButtonStyle?: React.CSSProperties;
  closeButtonClassName?: string;
  overlay?: boolean;
  overlayStyle?: React.CSSProperties;
  overlayClassName?: string;
}

/**
 * Molecule: Popup
 * A modal popup component that displays content with a title and close button.
 * Can be used for dialogs, modals, or any overlay content.
 */
export const Popup: React.FC<PopupProps> = ({
  title,
  children,
  onClose,
  style = {},
  className = "",
  titleStyle = {},
  titleClassName = "",
  contentStyle = {},
  contentClassName = "",
  closeButtonStyle = {},
  closeButtonClassName = "",
  overlay = true,
  overlayStyle = {},
  overlayClassName = "",
}) => {
  return (
    <>
      {/* Overlay */}
      {overlay && (
        <Container
          className={cn(
            "position-fixed bg-black opacity-50 transition-opacity z-index-4 popup-overlay",
            overlayClassName,
          )}
          style={overlayStyle}
          onClick={onClose}
        />
      )}

      {/* Popup Container */}
      <Container
        className={cn(
          "position-fixed d-flex items-center justify-center z-index-5 popup-container",
          className,
        )}
        style={style}
      >
        <div
          className={cn(
            "min-w-80 max-w-md bg-card shadow-lg border-radius-xl popup-content",
          )}
        >
          {/* Header with title and close button */}
          <Container className="relative d-flex items-center justify-center pl-xl pr-xl pt-xl">
            <Label
              className={cn(
                "text-lg font-semibold text-foreground",
                titleClassName,
              )}
              style={titleStyle}
            >
              {title}
            </Label>
            <IconButton
              icon={<X className="w-4 h-4 text-foreground" />}
              onClick={onClose}
              ariaLabel="Close popup"
              className={cn(
                "absolute right-4 text-nav-accent-dim hover:text-primary",
                closeButtonClassName,
              )}
              style={closeButtonStyle}
            />
          </Container>

          {/* Content Area */}
          <Container
            className={cn("px-6 py-4", contentClassName)}
            style={contentStyle}
          >
            {children}
          </Container>
        </div>
      </Container>
    </>
  );
};
