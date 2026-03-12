import { z } from "zod";

// User role values as a const object for TypeScript compatibility
export const UserRoleValues = {
  AGENCY: "AGENCY",
  CREATOR: "CREATOR",
  ADMIN: "ADMIN",
  BUSINESS: "BUSINESS",
} as const;

// Array of all role values
export const USER_ROLES = ["AGENCY", "CREATOR", "ADMIN", "BUSINESS"] as const;

// Zod schema for validation
export const UserRoleSchema = z.enum(USER_ROLES);

// Type definition
export type UserRole = (typeof USER_ROLES)[number];

// Re-export UserRole with enum property for backwards compatibility
export const UserRole = {
  ...UserRoleSchema,
  enum: UserRoleValues,
  Values: UserRoleValues,
};

export const UserSchema = z.object({
  id: z.string(),
  authUserId: z.string().nullable(),
  name: z.string().nullable(),
  email: z.string().email(),
  emailVerified: z.date().nullable(),
  image: z.string().nullable(),
  bannerImage: z.string().nullable(),
  role: UserRoleSchema,
  industryTypes: z.array(z.string()).nullable(), // For business users - industry types selection
  onboardingCompleted: z.boolean().nullable().optional(),
  onboardingCompletedAt: z.date().nullable().optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
});
export type User = z.infer<typeof UserSchema>;
