/**
 * Shared interests whitelist used across the application
 * Used in: Discovery filters, Profile editing, User onboarding
 */
export const INTERESTS_WHITELIST = [
  "Fashion",
  "Beauty",
  "Lifestyle",
  "Travel",
  "Food",
  "Fitness",
  "Technology",
  "Art",
  "Music",
  "Gaming",
  "Business",
  "Education",
  "Photography",
  "Sports",
  "Health",
  "Wellness",
  "Entertainment",
  "DIY",
  "Home",
  "Parenting",
  "Automotive",
  "Finance",
  "Politics",
  "Environment",
  "Science",
] as const;

export type Interest = (typeof INTERESTS_WHITELIST)[number];

/**
 * Personality traits whitelist for profile attributes
 */
export const PERSONALITY_TRAITS_WHITELIST = [
  "Authentic",
  "Creative",
  "Strategic",
  "Humorous",
  "Professional",
  "Friendly",
  "Energetic",
  "Calm",
  "Adventurous",
  "Reliable",
  "Innovative",
  "Analytical",
] as const;

export type PersonalityTrait = (typeof PERSONALITY_TRAITS_WHITELIST)[number];

/**
 * Content styles whitelist for creator profiles
 */
export const CONTENT_STYLES_WHITELIST = [
  "Elegant",
  "Minimal",
  "Trendy",
  "Bold",
  "Artistic",
  "Commercial",
  "Natural",
  "Polished",
  "Casual",
  "Luxury",
  "Vintage",
  "Modern",
] as const;

export type ContentStyle = (typeof CONTENT_STYLES_WHITELIST)[number];

/**
 * Most common languages for user profiles (top 15)
 */
export const COMMON_LANGUAGES = [
  "Deutsch",
  "English",
  "Español",
  "Français",
  "Italiano",
  "Nederlands",
  "Polski",
  "Português",
  "Русский",
  "中文",
  "日本語",
  "한국어",
  "العربية",
  "हिन्दी",
  "Türkçe",
] as const;

/**
 * Full languages whitelist (includes common + additional options)
 */
export const LANGUAGES_WHITELIST = [
  ...COMMON_LANGUAGES,
  "Svenska",
  "Norsk",
  "Dansk",
  "Suomi",
  "Български",
  "Română",
  "Ελληνικά",
  "עברית",
  "ไทย",
  "Tiếng Việt",
  "Bahasa Indonesia",
  "Bahasa Malaysia",
] as const;

export type Language = (typeof LANGUAGES_WHITELIST)[number];
