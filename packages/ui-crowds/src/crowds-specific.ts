/**
 * CROWDS-specific components
 *
 * These components contain CROWDS-specific business logic and types.
 * They are kept separate for backwards compatibility with existing CROWDS applications.
 *
 * For generalized components, use the main export or subpath imports:
 * - @mw/ui-crowds
 * - @mw/ui-crowds/atoms
 * - @mw/ui-crowds/molecules
 * - @mw/ui-crowds/organisms
 *
 * @example
 * ```tsx
 * import { AlchemyDashboard, CreatorCard, StripeConnectBanner } from '@mw/ui-crowds/crowds-specific';
 * ```
 */

// ===== ATOMS =====
// CROWDS-specific atoms (domain-specific)
export { CompanyBanner } from "./components/atoms/CompanyBanner";
export { OrderCards } from "./components/atoms/OrderCards";
export { SocialBadge } from "./components/atoms/SocialBadge";
export { VerificationBadge } from "./components/atoms/VerificationBadge";
export { ApplicationPending } from "./components/atoms/ApplicationPending";

// ===== MOLECULES =====
// Creator/Job related
export { CreatorCard } from "./components/molecules/CreatorCard";
export { JobCard } from "./components/molecules/JobCard";
export { MarketplaceCard } from "./components/molecules/MarketplaceCard";
export { OfferCard } from "./components/molecules/OfferCard";
export { ServiceCard } from "./components/molecules/ServiceCard";
export { ReviewCard } from "./components/molecules/ReviewCard";

// Industry/Location
export { IndustrySelector } from "./components/molecules/IndustrySelector";
export { LocationAutocomplete } from "./components/molecules/LocationAutocomplete";

// ===== ORGANISMS =====
// Alchemy (Gamification)
export { AlchemyFilterSidebar } from "./components/organisms/AlchemyFilterSidebar";
export { AlchemyMarketingSidebar } from "./components/organisms/AlchemyMarketingSidebar";
export { AlchemyDashboard } from "./components/organisms/AlchemyDashboard";
export { CraftingStatsCard } from "./components/organisms/CraftingStatsCard";
export { ProTipsCard } from "./components/organisms/ProTipsCard";
export { RarityGuideCard } from "./components/organisms/RarityGuideCard";
export { AchievementCard } from "./components/organisms/AchievementCard";
export { AlchemyUpgradeBanner } from "./components/organisms/AlchemyUpgradeBanner";

// Stripe/Payment
export { StripeConnectBanner } from "./components/organisms/StripeConnectBanner";
export { PaymentMethodBanner } from "./components/organisms/PaymentMethodBanner";
export { AddPaymentMethodDialog } from "./components/organisms/AddPaymentMethodDialog";
export { PaymentConfirmDialog } from "./components/organisms/PaymentConfirmDialog";
export { StripeConnectStatusCard } from "./components/organisms/StripeConnectStatusCard";

// Wallet
export { WalletPricingEditor } from "./components/organisms/WalletPricingEditor";
export { WalletFilterSidebar } from "./components/organisms/WalletFilterSidebar";
export { WalletAnalytics } from "./components/organisms/WalletAnalytics";
export { WalletHistory } from "./components/organisms/WalletHistory";
export { WalletAchievements } from "./components/organisms/WalletAchievements";
export { WalletPowerUps } from "./components/organisms/WalletPowerUps";
export { FeeCalculator } from "./components/organisms/FeeCalculator";
export { EarningsCalculator } from "./components/organisms/EarningsCalculator";
export { TaxCalculator } from "./components/organisms/TaxCalculator";

// Orders
export { OrderFilterSidebar } from "./components/organisms/OrderFilterSidebar";
export { OrdersGrid } from "./components/organisms/OrdersGrid";
export { OrderCompletionSidebar } from "./components/organisms/OrderCompletionSidebar";
export { OrderDetailEditor } from "./components/organisms/OrderDetailEditor";
export { OrderStepsSidebar } from "./components/organisms/OrderStepsSidebar";
export { OrderReviewSidebar } from "./components/organisms/OrderReviewSidebar";
export { OrderActionButtons } from "./components/organisms/OrderActionButtons";
export { OrderApplications } from "./components/organisms/OrderApplications";
export { OrderChatSection } from "./components/organisms/OrderChatSection";
export { OrderNegotiationChat } from "./components/organisms/OrderNegotiationChat";
export { OfferResponseSection } from "./components/organisms/OfferResponseSection";
export { OrderSpecificationProposal } from "./components/organisms/OrderSpecificationProposal";
export { ContentReviewSection } from "./components/organisms/ContentReviewSection";
export { ContentSelectionDialog } from "./components/organisms/ContentSelectionDialog";
export { ContentSummary } from "./components/organisms/ContentSummary";
export { CollapsedOrderHeader } from "./components/organisms/CollapsedOrderHeader";
export { CompletedOrderCard } from "./components/organisms/CompletedOrderCard";
export { JobApplicationModal } from "./components/organisms/JobApplicationModal";

// Profile
export { ProfileInfoSection } from "./components/organisms/ProfileInfoSection";
export { ProfileAboutSection } from "./components/organisms/ProfileAboutSection";
export { ProfileGallerySection } from "./components/organisms/ProfileGallerySection";
export { ProfileBookingSection } from "./components/organisms/ProfileBookingSection";
export { ProfileAnalyticsSection } from "./components/organisms/ProfileAnalyticsSection";
export { ProfileReviewsSection } from "./components/organisms/ProfileReviewsSection";
export { ProfileSocialsSection } from "./components/organisms/ProfileSocialsSection";
export { ProfileSidebar } from "./components/organisms/ProfileSidebar";
export { SimilarProfilesSection } from "./components/organisms/SimilarProfilesSection";
export { ProfileHeaderSection } from "./components/organisms/ProfileHeaderSection";
export { ProfileSocialMediaSection } from "./components/organisms/ProfileSocialMediaSection";

// Discovery
export { DiscoveryGrid } from "./components/organisms/DiscoveryGrid";
export { DiscoveryControls } from "./components/organisms/DiscoveryControls";
export { CreatorsList } from "./components/organisms/CreatorsList";
export { TopProfileContainer } from "./components/organisms/TopProfileContainer";

// Onboarding
export * from "./components/organisms/onboarding";

// Auth
export * from "./components/organisms/auth";

// ===== TEMPLATES =====
export * from "./components/templates";

// ===== PAGES =====
export * from "./components/pages";
