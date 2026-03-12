import React from "react";
import { CustomButton } from "./CustomButton";
import { Icon } from "./Icon";

/**
 * Props for OrderCards
 * @param title - Main title of the order (e.g., "UGC Order")
 * @param price - Price text to display (e.g., "from 50€")
 * @param icon - Icon element to display
 * @param buttonText - Text for the action button (default: "Buchen")
 * @param onButtonClick - Handler for button click
 * @param className - Additional CSS classes
 */
export interface OrderCardsProps {
  title: string;
  price?: number;
  buttonText?: string;
  onButtonClick?: () => void;
  className?: string;
}

/**
 * Atom: OrderCards
 * A card component displaying order information with title, price, icon, and action button
 * Based on Figma design: UGC Order card with "Buchen" button
 */
export const OrderCards: React.FC<OrderCardsProps> = ({
  title,
  price,
  buttonText = "Buchen",
  onButtonClick,
  className = "",
}) => {
  return (
    <div
      className={`bg-card/60 backdrop-blur-sm border rounded-md p-4 flex flex-col justify-between h-full transition-all duration-300 ease-out hover:scale-[1.02] hover:shadow-lg ${className}`}
      style={{
        borderColor: "hsl(var(--nav-accent) / 0.35)",
        boxShadow: "0 0 10px hsl(var(--nav-accent) / 0.08)",
      }}
    >
      {/* Header section - consistent height regardless of price */}
      <div className="flex flex-col gap-[5px] flex-1">
        <div className="flex items-center justify-between gap-[11px]">
          <h3 className="font-semibold text-md leading-[1.1] text-foreground flex-1">
            {title}
          </h3>
          {price && (
            <div className="flex justify-end">
              <span className="font-semibold text-md leading-[1.1] text-nav-accent-dim whitespace-nowrap">
                from {price}€
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Footer section */}
      <div className="flex flex-col mt-auto">
        <CustomButton
          onClick={onButtonClick || (() => {})}
          className="bg-[#DC3794] text-white font-medium text-[16px] leading-[1em] tracking-[-0.01em] rounded-[5px] px-8 py-[11px] shadow-lg bg-primary p-sm border-radius-md"
          style={{}}
        >
          {buttonText}
        </CustomButton>
      </div>
    </div>
  );
};
