import React from "react";
import * as Select from "@radix-ui/react-select";
import { ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "../..";

/**
 * Item for ComboBox
 * @param value - The value of the item
 * @param label - The display text for the item
 * @param disabled - Whether the item is disabled
 */
export interface ComboBoxItem {
  value: string;
  label: string;
  disabled?: boolean;
}

/**
 * Props for ComboBox
 * @param items - Array of items to display in the dropdown
 * @param value - Currently selected value
 * @param onChange - Handler for value change
 * @param placeholder - Placeholder text when no value is selected
 * @param disabled - Whether the combobox is disabled
 * @param required - Whether the field is required
 * @param className - Custom class name for the root container
 * @param style - Custom style for the root container
 * @param triggerClassName - Custom class name for the trigger button
 * @param triggerStyle - Custom style for the trigger button
 * @param contentClassName - Custom class name for the dropdown content
 * @param contentStyle - Custom style for the dropdown content
 * @param itemClassName - Custom class name for dropdown items
 * @param itemStyle - Custom style for dropdown items
 * @param selectedItemClassName - Custom class name for the selected item
 * @param scrollButtonClassName - Custom class name for scroll buttons
 * @param viewportClassName - Custom class name for the viewport
 * @param iconClassName - Custom class name for the chevron icon
 * @param size - Size variant of the combobox
 */
export interface ComboBoxProps {
  items: ComboBoxItem[];
  value?: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  className?: string;
  style?: React.CSSProperties;
  triggerClassName?: string;
  triggerStyle?: React.CSSProperties;
  contentClassName?: string;
  contentStyle?: React.CSSProperties;
  itemClassName?: string;
  itemStyle?: React.CSSProperties;
  selectedItemClassName?: string;
  scrollButtonClassName?: string;
  viewportClassName?: string;
  iconClassName?: string;
  size?: "sm" | "md" | "lg";
}

/**
 * Atom: ComboBox
 * A dropdown selection component that allows users to select from a list of items.
 * Built with Radix UI Select for accessibility and keyboard navigation.
 * Features scrolling for long lists.
 * All styling is customizable via className and style props.
 */
export const ComboBox: React.FC<ComboBoxProps> = ({
  items,
  value,
  onChange,
  placeholder = "Select an option...",
  disabled = false,
  required = false,
  className = "",
  style = {},
  triggerClassName = "",
  triggerStyle = {},
  contentClassName = "",
  contentStyle = {},
  itemClassName = "",
  itemStyle = {},
  selectedItemClassName = "",
  scrollButtonClassName = "",
  viewportClassName = "",
  iconClassName = "",
  size = "md",
}) => {
  const selectedItem = items.find((item) => item.value === value);

  // Default size-based classes
  const sizeClasses = {
    sm: "h-8 px-3 text-sm",
    md: "h-10 px-3 text-base",
    lg: "h-12 px-4 text-lg",
  };

  // Default trigger styles
  const defaultTriggerClass = cn(
    "flex items-center justify-between w-full border border-border rounded-md bg-card text-foreground placeholder:text-nav-accent-dim focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed transition-colors",
    sizeClasses[size],
    // Apply focus ring styles only if not overridden by triggerClassName
    !triggerClassName.includes("focus:ring") &&
      "focus:ring-2 focus:ring-blue-500 focus:border-transparent",
    triggerClassName,
  );

  // Default content styles with increased max height for better scrolling
  const defaultContentClass = cn(
    "overflow-hidden bg-card border border-border rounded-md shadow-lg z-50 min-w-[var(--radix-select-trigger-width)] max-h-[400px]",
    contentClassName,
  );

  // Default item styles
  const defaultItemClass = cn(
    "relative flex items-center px-3 py-2 text-sm text-foreground cursor-pointer hover:bg-accent focus:bg-accent focus:outline-none data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed",
    itemClassName,
  );

  // Default selected item styles - ensure text color is preserved
  const defaultSelectedItemClass = cn(
    "bg-blue-50 text-blue-900",
    selectedItemClassName,
  );

  // Default scroll button styles
  const defaultScrollButtonClass = cn(
    "flex items-center justify-center h-6 bg-card text-nav-accent-dim cursor-default",
    scrollButtonClassName,
  );

  // Default viewport styles
  const defaultViewportClass = cn("p-1", viewportClassName);

  // Default icon styles
  const defaultIconClass = cn("h-4 w-4 opacity-50", iconClassName);

  return (
    <div className={cn("relative", className)} style={style}>
      <Select.Root
        value={value}
        onValueChange={onChange}
        disabled={disabled}
        required={required}
      >
        <Select.Trigger className={defaultTriggerClass} style={triggerStyle}>
          <Select.Value placeholder={placeholder}>
            {selectedItem?.label || placeholder}
          </Select.Value>
          <Select.Icon className="ml-2">
            <ChevronDown className={defaultIconClass} />
          </Select.Icon>
        </Select.Trigger>

        <Select.Portal>
          <Select.Content
            className={defaultContentClass}
            style={contentStyle}
            position="popper"
            sideOffset={4}
          >
            <Select.ScrollUpButton className={defaultScrollButtonClass}>
              <ChevronUp className={defaultIconClass} />
            </Select.ScrollUpButton>

            <Select.Viewport className={defaultViewportClass}>
              {items.map((item) => (
                <Select.Item
                  key={item.value}
                  value={item.value}
                  disabled={item.disabled}
                  className={cn(
                    defaultItemClass,
                    item.value === value && selectedItemClassName,
                    // Only apply default text color for selected items if no custom hover styles are provided
                    item.value === value &&
                      !itemClassName.includes("hover:text-") &&
                      "text-foreground",
                  )}
                  style={itemStyle}
                >
                  <Select.ItemText>{item.label}</Select.ItemText>
                </Select.Item>
              ))}
            </Select.Viewport>

            <Select.ScrollDownButton className={defaultScrollButtonClass}>
              <ChevronDown className={defaultIconClass} />
            </Select.ScrollDownButton>
          </Select.Content>
        </Select.Portal>
      </Select.Root>
    </div>
  );
};
