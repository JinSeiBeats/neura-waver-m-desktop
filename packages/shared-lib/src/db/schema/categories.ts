/**
 * @mw/shared-lib — Category schema (subreddit-style)
 *
 * Tables: categories, categorySubscriptions
 * Shared across all finder repos + ETD.
 */
import { sqliteTable, text, integer, index, primaryKey } from "drizzle-orm/sqlite-core";
import { relations, sql } from "drizzle-orm";
import { users } from "./auth";

// ==================== CATEGORIES ====================

export const categories = sqliteTable("categories", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description"),
  iconUrl: text("icon_url"),
  color: text("color").default("#f97316"), // Orange default
  postCount: integer("post_count").default(0).notNull(),
  subscriberCount: integer("subscriber_count").default(0).notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
}, (table) => [
  index("categories_slug_idx").on(table.slug),
]);

export const categorySubscriptions = sqliteTable("category_subscriptions", {
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  categoryId: integer("category_id").notNull().references(() => categories.id, { onDelete: "cascade" }),
  createdAt: integer("created_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
}, (table) => [
  primaryKey({ columns: [table.userId, table.categoryId] }),
]);

// ==================== RELATIONS ====================

export const categoriesRelations = relations(categories, ({ many }) => ({
  subscriptions: many(categorySubscriptions),
}));

export const categorySubscriptionsRelations = relations(categorySubscriptions, ({ one }) => ({
  user: one(users, { fields: [categorySubscriptions.userId], references: [users.id] }),
  category: one(categories, { fields: [categorySubscriptions.categoryId], references: [categories.id] }),
}));

// ==================== TYPE EXPORTS ====================

export type Category = typeof categories.$inferSelect;
export type NewCategory = typeof categories.$inferInsert;
export type CategorySubscription = typeof categorySubscriptions.$inferSelect;
