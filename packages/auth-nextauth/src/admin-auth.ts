/**
 * Admin permission check utilities for NextAuth v5 sessions.
 *
 * These are framework-agnostic helper factories. Each consuming app calls
 * `createAdminAuth()` once, passing its own `auth` function and (optionally)
 * a `hasPermission` function and `isSuperAdmin` predicate.
 *
 * @example
 * ```ts
 * // src/lib/admin-auth.ts
 * import { createAdminAuth } from "@mw/auth-nextauth/admin-auth";
 * import { auth } from "./auth";
 * import { hasPermission } from "@/db/queries/permissions";
 *
 * export const {
 *   requireAdmin,
 *   requireSuperAdmin,
 *   requireAdminOnly,
 *   requireAdminOrThrow,
 *   requireAdminOnlyOrThrow,
 *   requireAdminWithMfa,
 *   requireMfa,
 *   requirePermission,
 * } = createAdminAuth({ auth, hasPermission });
 * ```
 */

/** Minimal session shape expected by admin-auth helpers. */
export interface AdminAuthSession {
  user: {
    id: string;
    role: string;
    hasAdminAccess: boolean;
    mfaVerified?: boolean;
    [key: string]: unknown;
  };
}

export interface AdminAuthConfig {
  /** The `auth()` function returned by NextAuth (or `createAuth`). */
  auth: () => Promise<AdminAuthSession | null>;

  /**
   * Predicate that returns `true` when the given role is a super-admin.
   * Defaults to checking `role === "admin"`.
   */
  isSuperAdmin?: (role: string | undefined | null) => boolean;

  /**
   * App-specific permission checker.
   * Required only if you use `requirePermission`.
   */
  hasPermission?: (
    userId: string,
    role: string,
    permission: string
  ) => Promise<boolean>;
}

type AuthResult<U> =
  | { error: null; user: U }
  | { error: string; user: null; mfaRequired?: boolean };

const DEFAULT_IS_SUPER_ADMIN = (role: string | undefined | null): boolean =>
  role === "admin";

/**
 * Create a set of admin-auth guard functions bound to the app's `auth()`.
 */
export function createAdminAuth(config: AdminAuthConfig) {
  const {
    auth,
    isSuperAdmin = DEFAULT_IS_SUPER_ADMIN,
    hasPermission,
  } = config;

  /** Returns `{ error, user }` -- allows admin panel access (admin, moderator, or class-based). */
  async function requireAdmin(): Promise<AuthResult<AdminAuthSession["user"]>> {
    const session = await auth();
    if (!session?.user?.id) {
      return { error: "Not authenticated", user: null };
    }
    if (!session.user.hasAdminAccess) {
      return { error: "Access denied. Admin access required.", user: null };
    }
    return { error: null, user: session.user };
  }

  /** Returns `{ error, user }` -- requires super-admin role only. */
  async function requireSuperAdmin(): Promise<AuthResult<AdminAuthSession["user"]>> {
    const session = await auth();
    if (!session?.user?.id) {
      return { error: "Not authenticated", user: null };
    }
    if (!isSuperAdmin(session.user.role)) {
      return { error: "Access denied. Admin role required.", user: null };
    }
    return { error: null, user: session.user };
  }

  /** Alias for backward compatibility. */
  const requireAdminOnly = requireSuperAdmin;

  /** Throws on failure, returns user directly. For throw-based action files. */
  async function requireAdminOrThrow(): Promise<AdminAuthSession["user"]> {
    const session = await auth();
    if (!session?.user) {
      throw new Error("Not authenticated");
    }
    if (!session.user.hasAdminAccess) {
      throw new Error("Not authorized");
    }
    return session.user;
  }

  /** Throws on failure, returns user directly. Requires super-admin role. */
  async function requireAdminOnlyOrThrow(): Promise<AdminAuthSession["user"]> {
    const session = await auth();
    if (!session?.user) {
      throw new Error("Not authenticated");
    }
    if (!isSuperAdmin(session.user.role)) {
      throw new Error("Admin access required");
    }
    return session.user;
  }

  /** Returns `{ error, user }` -- requires admin panel access AND MFA verification. */
  async function requireAdminWithMfa(): Promise<AuthResult<AdminAuthSession["user"]>> {
    const session = await auth();
    if (!session?.user?.id) {
      return { error: "Not authenticated", user: null };
    }
    if (!session.user.hasAdminAccess) {
      return { error: "Insufficient permissions", user: null };
    }
    if (!session.user.mfaVerified) {
      return { error: "mfa_required", mfaRequired: true, user: null };
    }
    return { error: null, user: session.user };
  }

  /** Returns `{ error, user }` -- requires authentication AND MFA verification. */
  async function requireMfa(): Promise<AuthResult<AdminAuthSession["user"]>> {
    const session = await auth();
    if (!session?.user?.id) {
      return { error: "Not authenticated", user: null };
    }
    if (!session.user.mfaVerified) {
      return { error: "mfa_required", mfaRequired: true, user: null };
    }
    return { error: null, user: session.user };
  }

  /** Returns `{ error, user }` -- requires admin access AND a specific permission key. */
  async function requirePermission(
    permissionKey: string
  ): Promise<AuthResult<AdminAuthSession["user"]>> {
    const session = await auth();
    if (!session?.user?.id) {
      return { error: "Not authenticated", user: null };
    }
    if (!session.user.hasAdminAccess) {
      return { error: "Access denied.", user: null };
    }
    if (!hasPermission) {
      throw new Error(
        "requirePermission called but no hasPermission function was provided to createAdminAuth"
      );
    }
    const allowed = await hasPermission(
      session.user.id,
      session.user.role,
      permissionKey
    );
    if (!allowed) {
      return {
        error: `Access denied. Missing permission: ${permissionKey}`,
        user: null,
      };
    }
    return { error: null, user: session.user };
  }

  return {
    requireAdmin,
    requireSuperAdmin,
    requireAdminOnly,
    requireAdminOrThrow,
    requireAdminOnlyOrThrow,
    requireAdminWithMfa,
    requireMfa,
    requirePermission,
  };
}
