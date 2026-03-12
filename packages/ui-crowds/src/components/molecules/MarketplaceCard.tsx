import React from "react";
import { Image, CustomButton, Icon, Label, Container } from "../atoms";
import { Heart } from "lucide-react";

/**
 * Props for MarketplaceCard
 * @param backgroundImage - URL for the background image
 * @param title - Main title of the marketplace item
 * @param dateRange - Date range string (e.g., "30.05.2025 → 15.06.2025")
 * @param statusText - Text for the status badge (e.g., "Join")
 * @param statusBadgeColor - Background color for the status badge (default: #D32E7E)
 * @param orderTypeIcon - Icon element for the order type indicator
 * @param orderTypeText - Text for the order type (e.g., "IG")
 * @param ctaBannerText - Text for the call-to-action banner at the top
 * @param onStatusClick - Handler for status badge click
 * @param onCardClick - Handler for card click
 * @param className - Additional CSS classes
 * @param imageAlt - Alt text for the background image
 */
export interface MarketplaceCardProps {
  backgroundImage: string;
  title: string;
  dateRange: string;
  statusText?: string;
  statusBadgeColor?: string;
  orderTypeIcon?: React.ReactElement;
  orderTypeText?: string;
  ctaBannerText?: string;
  isFavorite?: boolean;
  onStatusClick?: () => void;
  onCardClick?: () => void;
  onFavoriteClick?: () => void;
  className?: string;
  imageAlt?: string;
}

/**
 * Molecule: MarketplaceCard
 * A card component for marketplace items featuring background image, status badge,
 * order type indicator, and call-to-action banner
 */
export const MarketplaceCard: React.FC<MarketplaceCardProps> = ({
  backgroundImage,
  title,
  dateRange,
  statusText = "Join",
  statusBadgeColor = "var(--primary)",
  orderTypeIcon,
  orderTypeText,
  ctaBannerText,
  isFavorite = false,
  onStatusClick,
  onCardClick,
  onFavoriteClick,
  className = "",
  imageAlt = "Marketplace item",
}) => {
  return (
    <Container
      className={`relative w-[312px] h-[312px] rounded-2xl overflow-hidden cursor-pointer group ${className}`}
      onClick={onCardClick}
      style={{
        border: "2px solid transparent", // Invisible border to preserve layout
        minHeight: "312px", // Ensure minimum height
        minWidth: "312px", // Ensure minimum width
      }}
    >
      {/* Background Image */}
      <Container className="absolute inset-0">
        <Image
          src={backgroundImage}
          alt={imageAlt}
          className="w-full h-full object-cover"
        />
        {/* Progressive blur overlay with fade effect */}
        <Container
          className="absolute"
          style={{
            bottom: "-0.5px",
            left: "0",
            width: "312px",
            height: "7rem",
          }}
        >
          <Container className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent opacity-90" />
          <Container
            className="absolute inset-0"
            style={{
              backdropFilter: "blur(1px)",
              WebkitBackdropFilter: "blur(1px)",
            }}
          />
        </Container>
      </Container>

      {/* Call-to-Action Banner */}
      {ctaBannerText && (
        <Container
          className="absolute"
          style={{ top: "46px", left: "0px", width: "137px", height: "27px" }}
        >
          <Container
            className="bg-card w-full h-full flex items-center justify-center"
            style={{
              borderTopRightRadius: "8px",
              borderBottomRightRadius: "8px",
            }}
          >
            <Label
              className="text-xs font-bold text-nav-accent-dim text-center"
              style={{ fontSize: "10px", lineHeight: "1em" }}
            >
              {ctaBannerText}
            </Label>
          </Container>
        </Container>
      )}

      {/* Status Badge */}
      {statusText && (
        <Container
          className="absolute"
          style={{ bottom: "1.25rem", right: "1.25rem" }}
        >
          <CustomButton
            onClick={(e) => {
              e.stopPropagation();
              onStatusClick?.();
            }}
            className="text-white font-normal text-sm px-3 py-2 rounded transition-all duration-200 hover:opacity-90"
            style={{ backgroundColor: statusBadgeColor }}
          >
            {statusText}
          </CustomButton>
        </Container>
      )}

      {/* Order Type Badge */}
      {(orderTypeIcon || orderTypeText) && (
        <Container className="absolute" style={{ top: "11px", left: "14px" }}>
          <Container className="flex text-sm items-center p-1 rounded-md gap-2 bg-blurred">
            {orderTypeIcon && (
              <Icon icon={orderTypeIcon} className="w-4 h-4 text-white" />
            )}
            {orderTypeText && (
              <Label className="text-white">{orderTypeText}</Label>
            )}
          </Container>
        </Container>
      )}

      {/* Favorite Button */}
      <Container
        className="absolute"
        style={{ top: "11px", right: "14px", zIndex: 10 }}
      >
        <CustomButton
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onFavoriteClick?.();
          }}
          className="flex items-center justify-center transition-all duration-200 hover:opacity-90 hover:scale-105"
          style={{
            width: "2.5rem",
            height: "2.5rem",
            borderRadius: "9999px",
            backgroundColor: "rgba(0, 0, 0, 0.3)",
            border: "1px solid rgba(255, 255, 255, 0.1)",
            backdropFilter: "blur(8px)",
            WebkitBackdropFilter: "blur(8px)",
            padding: "4px",
            zIndex: 20,
            position: "relative",
          }}
          aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
        >
          <Heart
            size={32}
            color="white"
            fill={isFavorite ? "var(--color-primary)" : "transparent"}
            style={{
              transition: "fill 0.2s ease-in-out",
            }}
          />
        </CustomButton>
      </Container>

      {/* Content at Bottom */}
      <Container
        className="absolute"
        style={{ bottom: "50px", left: "14px", right: "14px" }}
      >
        <Container className="text-white">
          <Label
            className="text-white font-medium block mb-3"
            style={{
              fontSize: "24px",
              lineHeight: "1.1em",
              fontFamily: "Instrument Sans",
            }}
          >
            {title}
          </Label>
        </Container>
      </Container>

      {/* Date Range */}
      <Container
        className="absolute"
        style={{ bottom: "30px", left: "14px", right: "14px" }}
      >
        <Label
          className="text-white block"
          style={{
            fontSize: "16px",
            lineHeight: "1em",
            fontFamily: "Instrument Sans",
            fontWeight: "400",
          }}
        >
          {dateRange}
        </Label>
      </Container>

      {/* Hover Effect */}
      <Container className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all duration-200" />
    </Container>
  );
};
