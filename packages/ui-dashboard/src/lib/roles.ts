import type { DashboardConfig } from "../types";

export interface RoleChecker {
  hasRole: (userRole: string, requiredRole: string) => boolean;
  isAdmin: (userRole: string) => boolean;
  canEdit: (userRole: string) => boolean;
  canView: (userRole: string) => boolean;
}

/**
 * Create a role checker based on the dashboard's configured roles.
 * Roles are ordered by permission level (last = highest).
 */
export function createRoleChecker(config: DashboardConfig): RoleChecker {
  const roles = config.roles;
  const roleIndex = (role: string) => roles.indexOf(role);

  return {
    hasRole: (userRole, requiredRole) => roleIndex(userRole) >= roleIndex(requiredRole),
    isAdmin: (userRole) => userRole === roles[roles.length - 1],
    canEdit: (userRole) => roleIndex(userRole) >= 1,
    canView: (_userRole) => true,
  };
}
