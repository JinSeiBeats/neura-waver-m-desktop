/**
 * Check if a role is admin (the highest role).
 * The "admin" role is the top-level role across all Finder apps.
 */
export function isSuperAdmin(role: string | undefined | null): boolean {
  return role === "admin";
}

/**
 * Check if a user can access the admin panel.
 * Uses dependency injection for the hasClassAssignments query (app-specific).
 * True for: admin, moderator, or users with class assignments.
 */
export async function canAccessAdminPanel(
  userId: string,
  role: string,
  hasClassAssignments: (userId: string) => Promise<boolean>
): Promise<boolean> {
  if (isSuperAdmin(role)) return true;
  if (role === "moderator") return true; // legacy support
  return hasClassAssignments(userId);
}
