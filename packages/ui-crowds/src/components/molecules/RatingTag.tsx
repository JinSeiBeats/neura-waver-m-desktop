import React from "react";
import { Icon, Label } from "../atoms/";

/**
 * Props for RatingTag
 * @param rating - The rating value to display (e.g., "4.8")
 * @param reviewCount - The number of reviews (optional, will be displayed in parentheses)
 * @param showStar - Whether to show the star icon (default: true)
 * @param style - Custom style for the rating tag container
 * @param className - Custom class for the rating tag container
 */
export interface RatingTagProps {
  rating: string;
  reviewCount?: number;
  showStar?: boolean;
  style?: React.CSSProperties;
  className?: string;
}

/**
 * Molecule: RatingTag
 * A rating tag component displaying a star icon, rating value, and optional review count.
 * Features: Pink background with pink border, star icon, rating value in bold, and review count in parentheses.
 */
export const RatingTag: React.FC<RatingTagProps> = ({
  rating,
  reviewCount,
  showStar = true,
  style = {},
  className = "",
}) => {
  const starIcon = (
    <svg width="14" height="14" viewBox="0 0 19 18" className="star-icon">
      <path d="M11.5111 1.54632L12.1752 3.55877C12.4753 4.49022 13.3399 5.12343 14.3185 5.12847H16.4114C17.393 5.12224 18.2657 5.75197 18.5692 6.68547C18.8727 7.61896 18.5372 8.64154 17.7396 9.21374L16.019 10.4615C15.2269 11.0365 14.8941 12.0554 15.1939 12.9871L15.858 14.9995C16.1865 15.9344 15.8658 16.9742 15.0678 17.5617C14.2698 18.1492 13.1817 18.1466 12.3865 17.5553L10.6961 16.2976C9.90365 15.7235 8.83209 15.7235 8.03965 16.2976L6.3492 17.5553C5.55845 18.1341 4.48436 18.1356 3.69196 17.5591C2.89956 16.9826 2.57044 15.9602 2.87773 15.0297L3.54183 13.0173C3.84165 12.0855 3.50879 11.0667 2.71673 10.4916L0.95584 9.2238C0.142105 8.65042 -0.199126 7.61113 0.116361 6.66699C0.431848 5.72285 1.32933 5.09747 2.3243 5.12847H4.41725C5.39047 5.12629 6.2534 4.50239 6.5605 3.57889L7.22461 1.56644C7.52233 0.636901 8.38452 0.00460743 9.36056 2.50631e-05C10.3366 -0.0045573 11.2047 0.619613 11.5111 1.54632Z" />
    </svg>
  );

  const defaultStyle: React.CSSProperties = {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: "4px",
    padding: "6px 8px",
    backgroundColor: "#F5D1E2",
    border: "1px solid #D32E7E",
    borderRadius: "4px",
    width: "fit-content",
    height: "24px",
    minHeight: "24px",
    ...style,
  };

  const ratingStyle: React.CSSProperties = {
    fontFamily: "Instrument Sans",
    fontWeight: 600,
    fontSize: "14px",
    lineHeight: "16px",
    color: "#D32E7E",
    margin: 0,
  };

  const reviewCountStyle: React.CSSProperties = {
    fontFamily: "Instrument Sans",
    fontWeight: 400,
    fontSize: "14px",
    lineHeight: "16px",
    letterSpacing: "-1%",
    color: "#D32E7E",
    margin: 0,
  };

  return (
    <div style={defaultStyle} className={className}>
      {showStar && (
        <Icon
          icon={starIcon}
          style={{
            width: "14px",
            height: "14px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        />
      )}
      <Label style={ratingStyle}>{rating.toString()}</Label>
      {reviewCount !== undefined && (
        <Label style={reviewCountStyle}>{`(${reviewCount})`}</Label>
      )}
    </div>
  );
};
