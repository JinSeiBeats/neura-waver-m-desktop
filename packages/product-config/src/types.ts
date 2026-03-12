export interface ProductNavItem {
  translationKey: string;
  href: string;
}

export interface ProductEmailConfig {
  domain: string;
  senderEmail: string;
  contactEmail: string;
  appDisplayName: string;
  brandColor: string;
}

export interface ProductConfig {
  // Identity
  singular: string;        // "machine", "filament", "resin", "finder"
  plural: string;          // "machines", "filaments", "resins", "finders"
  singularCap: string;     // "Machine", "Filament", "Resin", "Finder"
  pluralCap: string;       // "Machines", "Filaments", "Resins", "Finders"

  // Database
  typeField: string;       // "machineType", "materialType", "resinType", "category"
  productIdColumn: string; // "machineId", "filamentId", "resinId", "finderAppId"

  // Routes
  productRoute: string;        // "/machines", "/filaments", "/resins", "/finders"
  productDetailRoute: string;  // "/machines/[slug]", etc.
  compareRoute: string;        // "/machines/compare", etc.

  // Translation keys
  listPageKey: string;     // "machines", "filaments", "resins", "finders"
  detailPageKey: string;   // "machine_detail", etc.

  // SEO
  seoAuditPaths: string[];

  // Permissions
  managementPermission: string;  // "management.machines", etc.

  // Labels
  productLabel: string;
  productsLabel: string;
  reviewLabel: string;
  reviewsLabel: string;
  offerLabel: string;
  manufacturerLabel: string;
  manufacturersLabel: string;

  // Email
  email: ProductEmailConfig;

  // Navigation
  navDropdownItems: ProductNavItem[];

  // Feature flags (FinderFinder differences)
  hasReviews: boolean;      // false for FinderFinder
  hasOffers: boolean;       // false for FinderFinder
  hasProductFavorites: boolean;  // false for FinderFinder
  hasManufacturers: boolean;     // false for FinderFinder

  // Storage keys
  themeStorageKey: string;  // "finderfinder-theme", etc.
  consentStorageKey: string;

  // Deployment
  dbFileName: string;            // "finderfinder.db", "filamenthub.db", etc.
  port: number;                  // 3000, 3001, 3002, 3003
  prodUrl: string;               // "https://www.finderfinder.org", etc.

  // Next.js config
  imageDomains: string[];        // Extra image domains for next.config remotePatterns
  extraServerPackages: string[]; // Extra serverExternalPackages for next.config
}
