/**
 * @mw/shared-lib — Admin schema
 *
 * Tables: userClasses, userClassPermissions, userClassAssignments,
 *         adminPermissions, adminAuditLog, adminUserNotes
 *
 * Shared across all finder repos + ETD.
 */
import { sqliteTable, text, integer, index, uniqueIndex } from "drizzle-orm/sqlite-core";
import { relations, sql } from "drizzle-orm";
import { users } from "./auth";

// ==================== USER CLASSES (Role-Based Access) ====================

export const userClasses = sqliteTable("user_classes", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  slug: text("slug").notNull(),
  description: text("description"),
  color: text("color").default("#6B7280").notNull(),
  isSystem: integer("is_system", { mode: "boolean" }).default(false).notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
}, (table) => [
  uniqueIndex("user_classes_name_idx").on(table.name),
  uniqueIndex("user_classes_slug_idx").on(table.slug),
]);

export const userClassPermissions = sqliteTable("user_class_permissions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  classId: integer("class_id").notNull().references(() => userClasses.id, { onDelete: "cascade" }),
  permissionKey: text("permission_key").notNull(),
}, (table) => [
  uniqueIndex("ucp_class_perm_idx").on(table.classId, table.permissionKey),
]);

export const userClassAssignments = sqliteTable("user_class_assignments", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  classId: integer("class_id").notNull().references(() => userClasses.id, { onDelete: "cascade" }),
  assignedBy: text("assigned_by").references(() => users.id, { onDelete: "set null" }),
  assignedAt: integer("assigned_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
}, (table) => [
  uniqueIndex("uca_user_class_idx").on(table.userId, table.classId),
  index("uca_user_idx").on(table.userId),
  index("uca_class_idx").on(table.classId),
]);

// ==================== ADMIN PERMISSIONS (Per-User) ====================

export const adminPermissions = sqliteTable("admin_permissions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  permissionKey: text("permission_key").notNull(),
  granted: integer("granted", { mode: "boolean" }).default(false).notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
}, (table) => [
  uniqueIndex("admin_perms_user_key_idx").on(table.userId, table.permissionKey),
  index("admin_perms_user_idx").on(table.userId),
]);

// ==================== ADMIN AUDIT LOG ====================

export const adminAuditLog = sqliteTable("admin_audit_log", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  actorId: text("actor_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  targetUserId: text("target_user_id").references(() => users.id, { onDelete: "set null" }),
  action: text("action").notNull(),
  details: text("details", { mode: "json" }).$type<Record<string, unknown>>(),
  createdAt: integer("created_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
}, (table) => [
  index("audit_actor_idx").on(table.actorId),
  index("audit_target_idx").on(table.targetUserId),
  index("audit_created_idx").on(table.createdAt),
]);

// ==================== ADMIN USER NOTES ====================

export const adminUserNotes = sqliteTable("admin_user_notes", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  authorId: text("author_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  content: text("content").notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
}, (table) => [
  index("notes_user_idx").on(table.userId),
]);

// ==================== RELATIONS ====================

export const userClassesRelations = relations(userClasses, ({ many }) => ({
  permissions: many(userClassPermissions),
  assignments: many(userClassAssignments),
}));

export const userClassPermissionsRelations = relations(userClassPermissions, ({ one }) => ({
  userClass: one(userClasses, { fields: [userClassPermissions.classId], references: [userClasses.id] }),
}));

export const userClassAssignmentsRelations = relations(userClassAssignments, ({ one }) => ({
  user: one(users, { fields: [userClassAssignments.userId], references: [users.id] }),
  userClass: one(userClasses, { fields: [userClassAssignments.classId], references: [userClasses.id] }),
  assignedByUser: one(users, { fields: [userClassAssignments.assignedBy], references: [users.id] }),
}));

export const adminPermissionsRelations = relations(adminPermissions, ({ one }) => ({
  user: one(users, { fields: [adminPermissions.userId], references: [users.id] }),
}));

export const adminAuditLogRelations = relations(adminAuditLog, ({ one }) => ({
  actor: one(users, { fields: [adminAuditLog.actorId], references: [users.id] }),
  targetUser: one(users, { fields: [adminAuditLog.targetUserId], references: [users.id] }),
}));

export const adminUserNotesRelations = relations(adminUserNotes, ({ one }) => ({
  user: one(users, { fields: [adminUserNotes.userId], references: [users.id] }),
  author: one(users, { fields: [adminUserNotes.authorId], references: [users.id] }),
}));

// ==================== TYPE EXPORTS ====================

export type UserClass = typeof userClasses.$inferSelect;
export type NewUserClass = typeof userClasses.$inferInsert;
export type UserClassPermission = typeof userClassPermissions.$inferSelect;
export type UserClassAssignment = typeof userClassAssignments.$inferSelect;
export type AdminPermission = typeof adminPermissions.$inferSelect;
export type NewAdminPermission = typeof adminPermissions.$inferInsert;
export type AuditLogEntry = typeof adminAuditLog.$inferSelect;
export type UserNote = typeof adminUserNotes.$inferSelect;
