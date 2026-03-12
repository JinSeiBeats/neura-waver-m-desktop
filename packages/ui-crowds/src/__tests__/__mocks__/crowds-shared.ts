/**
 * Mock for @crowds/shared package
 * Used in test environment where the actual package isn't available
 */

export const INDUSTRY_TYPES_WHITELIST = [
  'Technology',
  'Healthcare',
  'Finance',
  'Education',
  'Retail',
  'Manufacturing',
  'Entertainment',
  'Real Estate',
  'Food & Beverage',
  'Transportation',
];

// Add any other exports from @crowds/shared that are needed
export default {
  INDUSTRY_TYPES_WHITELIST,
};
