import React, { useState } from "react";
import { Container, Label, CustomButton } from "../atoms";
import { Header, HeaderProps } from "../organisms";
import { ToggleStateSwitch, MarketplaceCard } from "../molecules";

/**
 * Interface for marketplace items
 */
export interface MarketplaceItem {
  id: string;
  backgroundImage: string;
  title: string;
  dateRange: string;
  statusText?: string;
  statusBadgeColor?: string;
  orderTypeIcon?: React.ReactElement;
  orderTypeText?: string;
  ctaBannerText?: string;
  imageAlt?: string;
  isFavorite?: boolean;
}

/**
 * Props for MarketplacePage
 * @param toggleStates - Array of toggle state options for filtering
 * @param headerProps - Props for the header component
 * @param marketplaceItems - Array of marketplace items to display
 * @param onItemClick - Handler for marketplace item click
 * @param onItemStatusClick - Handler for marketplace item status button click
 * @param onFavoriteClick - Handler for marketplace item favorite toggle
 */
export interface MarketplacePageProps {
  toggleStates?: string[];
  headerProps?: HeaderProps;
  marketplaceItems?: MarketplaceItem[];
  onItemClick?: (item: MarketplaceItem) => void;
  onItemStatusClick?: (item: MarketplaceItem) => void;
  onFavoriteClick?: (item: MarketplaceItem) => void;
}

/**
 * Page: MarketplacePage
 * A marketplace page displaying available offers with filtering capabilities
 * Based on atomic design principles with reusable components
 */
export const MarketplacePage: React.FC<MarketplacePageProps> = ({
  toggleStates = ["All orders", "Instagram orders", "UGC orders"],
  headerProps,
  marketplaceItems = [],
  onItemClick,
  onItemStatusClick,
  onFavoriteClick,
}) => {
  const [orderType, setOrderType] = useState(toggleStates[0]);
  const [showMore, setShowMore] = useState(false);
  const [favoriteItems, setFavoriteItems] = useState<Set<string>>(new Set());
  const INITIAL_DISPLAY_COUNT = 12;

  // Handle favorite toggle
  const handleFavoriteClick = (item: MarketplaceItem) => {
    setFavoriteItems((prev) => {
      const newSet = new Set(prev);
      const wasFavorite = newSet.has(item.id);
      if (wasFavorite) {
        newSet.delete(item.id);
      } else {
        newSet.add(item.id);
      }
      return newSet;
    });
    onFavoriteClick?.(item);
  };

  // Filter items based on selected order type
  const allItems = React.useMemo(() => {
    if (orderType === "All orders") {
      return marketplaceItems;
    } else if (orderType === "Instagram orders") {
      return marketplaceItems.filter((item) => item.orderTypeText === "IG");
    } else if (orderType === "UGC orders") {
      return marketplaceItems.filter((item) => item.orderTypeText === "UGC");
    }
    return marketplaceItems;
  }, [marketplaceItems, orderType]);

  const displayItems = showMore
    ? allItems
    : allItems.slice(0, INITIAL_DISPLAY_COUNT);
  const hasMoreItems = allItems.length > INITIAL_DISPLAY_COUNT;

  return (
    <Container className="bg-background min-h-screen">
      {/* Header */}
      {headerProps && <Header {...headerProps} />}

      <Container className="max-w-7xl mx-auto px-4 py-8">
        {/* Filter Toggle */}
        <Container className="flex justify-center mb-8">
          <Container className="w-50">
            <ToggleStateSwitch
              options={toggleStates}
              defaultSelected={0}
              onToggle={(_, value) => {
                setOrderType(value);
                setShowMore(false); // Reset show more when filter changes
              }}
              className="flex relative rounded-full border-none bg-beige w-full h-15"
              thumbClassName="absolute bg-beige-light rounded-full z-0"
              buttonClassName="flex flex-1 items-center justify-center bg-transparent border-none rounded-full text-nav-accent-dim text-base cursor-pointer transition-all duration-200 z-10 py-1 px-4"
              selectedButtonClassName="font-bold shadow-md"
              unselectedButtonClassName="font-normal"
            />
          </Container>
        </Container>

        {/* Marketplace Grid */}
        <Container
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, minmax(312px, 312px))",
            gap: "1rem",
            padding: "20px",
            justifyContent: "center",
          }}
        >
          {displayItems.map((item, _) => {
            const isFavorite = item.isFavorite || favoriteItems.has(item.id);
            return (
              <MarketplaceCard
                key={item.id}
                backgroundImage={item.backgroundImage}
                title={item.title}
                dateRange={item.dateRange}
                statusText={item.statusText}
                statusBadgeColor={item.statusBadgeColor}
                orderTypeIcon={item.orderTypeIcon}
                orderTypeText={item.orderTypeText}
                ctaBannerText={item.ctaBannerText}
                imageAlt={item.imageAlt}
                isFavorite={isFavorite}
                onCardClick={() => onItemClick?.(item)}
                onStatusClick={() => onItemStatusClick?.(item)}
                onFavoriteClick={() => handleFavoriteClick(item)}
              />
            );
          })}
        </Container>

        {/* Show More Button */}
        {hasMoreItems && !showMore && (
          <Container className="flex justify-center mt-8">
            <CustomButton
              onClick={() => setShowMore(true)}
              className="px-8 py-3 bg-primary text-white rounded-lg font-medium hover:opacity-90 transition-opacity duration-200"
            >
              Show More
            </CustomButton>
          </Container>
        )}

        {/* Empty State */}
        {displayItems.length === 0 && (
          <Container className="text-center py-12">
            <Label className="text-nav-accent-dim text-lg">
              No marketplace items available for "{orderType}"
            </Label>
          </Container>
        )}
      </Container>
    </Container>
  );
};
