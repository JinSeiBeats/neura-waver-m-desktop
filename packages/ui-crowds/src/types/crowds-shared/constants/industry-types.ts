/**
 * Comprehensive list of industry types for business profile categorization
 * Used in filters, profile setup, and business matching
 */
export const INDUSTRY_TYPES_WHITELIST = [
  "Fashion & Apparel",
  "Technology & Software",
  "Retail & E-commerce",
  "SaaS & Cloud Services",
  "Health & Wellness",
  "Food & Beverage",
  "Beauty & Cosmetics",
  "Travel & Tourism",
  "Automotive",
  "Financial Services",
  "Real Estate",
  "Entertainment & Media",
  "Education & Learning",
  "Sports & Fitness",
  "Home & Garden",
  "B2B Services",
  "Sustainability & Green Tech",
  "Gaming & Esports",
  "Art & Design",
  "Consulting",
  "Marketing & Advertising",
  "Professional Services",
  "Non-profit",
  "Government",
  "Other",
] as const;

export type IndustryType = (typeof INDUSTRY_TYPES_WHITELIST)[number];
