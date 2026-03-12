import React, { useState, useRef, useEffect } from "react";
import { Icon, IconProps, Label, Container } from "../atoms/";

/**
 * Props for IconWithLabelWithPopup
 * @param icon - Icon element to display
 * @param label - Label text
 * @param popupText - Text to show in popup
 * @param style - Custom style for container
 * @param labelStyle - Custom style for label
 * @param iconStyle - Custom style for icon
 * @param className - Custom class for container
 * @param labelClassName - Custom class for label
 * @param iconClassName - Custom class for icon
 */
export interface IconWithLabelWithPopupProps {
  icon: IconProps["icon"];
  label: string;
  popupText: string;
  style?: React.CSSProperties;
  labelStyle?: React.CSSProperties;
  iconStyle?: React.CSSProperties;
  className?: string;
  labelClassName?: string;
  iconClassName?: string;
}

/**
 * Molecule: IconWithLabelWithPopup
 * Displays an icon with a label. On click, shows a small popup with text. Popup can also appear on hover (after delay).
 */
export const IconWithLabelWithPopup: React.FC<IconWithLabelWithPopupProps> = ({
  icon,
  label,
  popupText,
  style = { marginTop: 8 },
  labelStyle = { color: "#BABABA" },
  iconStyle = { color: "#BABABA", marginRight: 8 },
  className = "",
  labelClassName = "",
  iconClassName = "",
}) => {
  // State for popup visibility and hover logic
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [hoverActive, setHoverActive] = useState(false);
  const [popupHovered, setPopupHovered] = useState(false);
  const [shouldRender, setShouldRender] = useState(false); // for fade-out
  const hoverTimeout = useRef<NodeJS.Timeout | null>(null);
  const fadeTimeout = useRef<NodeJS.Timeout | null>(null);
  const containerRef = useRef<HTMLSpanElement>(null);

  // Close popup on outside click (only for click-opened)
  useEffect(() => {
    if (!open) return;
    function handleClick(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  // Close popup when mouse leaves both trigger and popup
  useEffect(() => {
    if (open && !hovered && !popupHovered) {
      setOpen(false);
    }
  }, [open, hovered, popupHovered]);

  // Handle hover delay for popup
  useEffect(() => {
    if (hovered) {
      hoverTimeout.current = setTimeout(() => setHoverActive(true), 1000);
    } else {
      setHoverActive(false);
      if (hoverTimeout.current) {
        clearTimeout(hoverTimeout.current);
        hoverTimeout.current = null;
      }
    }
    return () => {
      if (hoverTimeout.current) {
        clearTimeout(hoverTimeout.current);
        hoverTimeout.current = null;
      }
    };
  }, [hovered]);

  // Fade in/out logic for popup
  const showPopup = open || hoverActive;
  useEffect(() => {
    if (showPopup) {
      setShouldRender(true);
      if (fadeTimeout.current) {
        clearTimeout(fadeTimeout.current);
        fadeTimeout.current = null;
      }
    } else if (shouldRender) {
      fadeTimeout.current = setTimeout(() => setShouldRender(false), 1000);
    }
    return () => {
      if (fadeTimeout.current) {
        clearTimeout(fadeTimeout.current);
        fadeTimeout.current = null;
      }
    };
  }, [showPopup]);

  return (
    <Container
      as="span"
      ref={containerRef}
      className={`relative inline-flex flex-col items-start cursor-pointer select-none ${className}`}
      style={style}
      onClick={() => {
        setOpen((v) => !v); // Toggle popup on click
        setHoverActive(false); // Cancel hover popup if click
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <Container as="span" className="inline-flex items-center">
        <Icon icon={icon} style={iconStyle} className={iconClassName} />
        <Label style={labelStyle}>{label}</Label>
      </Container>
      {/* Popup always rendered for fade-out */}
      {shouldRender && (
        <div
          className={`absolute left-1/2 z-20 mt-sm -translate-x-1/2 whitespace-nowrap rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground shadow-lg cursor-default ${showPopup ? "opacity-100 translate-y-0 pointer-events-auto" : "opacity-0 translate-y-2 pointer-events-none"}`}
          style={{ top: "100%" }}
          onMouseEnter={() => setPopupHovered(true)}
          onMouseLeave={() => setPopupHovered(false)}
        >
          {popupText}
        </div>
      )}
    </Container>
  );
};
