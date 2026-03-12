import React from "react";
import { CustomButton } from "../atoms/CustomButton";
import { Icon } from "../atoms/Icon";

/**
 * Props for OfferCard
 * @param title - Main title of the offer
 * @param price - Price text to display
 * @param description - Description text
 * @param icon - Icon element to display
 * @param isEditable - Whether the card should show an edit button (default: true)
 * @param onEditClick - Handler for edit button click (required when isEditable is true)
 * @param className - Additional CSS classes
 */
export interface OfferCardProps {
  title: string;
  price: string;
  description: string;
  icon: React.ReactElement;
  isEditable?: boolean;
  onEditClick?: () => void;
  className?: string;
}

/**
 * Molecule: OfferCard
 * A card component displaying offer information with title, price, description, icon, and edit button
 */
export const OfferCard: React.FC<OfferCardProps> = ({
  title,
  price,
  description,
  icon,
  isEditable = true,
  onEditClick,
  className = "",
}) => {
  return (
    <div
      className={`bg-card border border-black border-opacity-5 rounded-2xl p-6 flex flex-col gap-6 w-40 min-w-40 h-64 transition-all duration-300 ease-out hover:scale-[1.02] hover:shadow-lg ${className}`}
    >
      {/* Header section */}
      <div className="flex flex-col gap-2 flex-1">
        <div className="flex items-center justify-between gap-4">
          <h3 className="font-semibold text-[17px] leading-[1.1] text-primary flex-1">
            {title}
          </h3>
          <span className="font-semibold text-[17px] leading-[1.1] text-primary whitespace-nowrap">
            {price}
          </span>
        </div>
        <p className="leading-6 tracking-[-0.01em] text-nav-accent-dim overflow-hidden flex-1">
          {description}
        </p>
      </div>

      {/* Footer section */}
      <div className="flex items-end justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="bg-card rounded-lg p-1 flex items-center gap-2">
            <Icon icon={icon} className="w-6 h-6 text-nav-accent-dim" />
          </div>
        </div>
        {isEditable && (
          <CustomButton
            onClick={onEditClick || (() => {})}
            className="bg-primary text-primary-foreground font-size-md rounded-lg box-shadow-lg font-weight-500 pt-sm pb-sm pl-xl pr-xl"
            style={{}}
          >
            Edit
          </CustomButton>
        )}
      </div>
    </div>
  );
};
