/**
 * @mw/shared-lib — Collections schema
 *
 * Tables: collections, collectionItems, collectionFavorites
 *
 * GENERIC: collectionItems does NOT include a product-specific FK.
 * Each consuming repo adds its own product FK (filamentId, resinId, etc.)
 * to collectionItems in their local schema.
 */
import { sqliteTable, text, integer, index, uniqueIndex, primaryKey } from "drizzle-orm/sqlite-core";
import { relations, sql } from "drizzle-orm";
import { users } from "./auth";

// ==================== COLLECTIONS ====================

export const collections = sqliteTable("collections", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  slug: text("slug").notNull(), // {username}-{collection-name-slugified}
  description: text("description"),
  coverImageUrl: text("cover_image_url"),
  visibility: text("visibility", {
    enum: ["private", "public", "unlisted"]
  }).default("private").notNull(),
  isDefault: integer("is_default", { mode: "boolean" }).default(false).notNull(),
  itemCount: integer("item_count").default(0).notNull(),
  favoriteCount: integer("favorite_count").default(0).notNull(),
  shareUrl: text("share_url"),
  createdAt: integer("created_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
}, (table) => [
  index("collections_user_idx").on(table.userId),
  uniqueIndex("collections_slug_idx").on(table.slug),
  index("collections_visibility_idx").on(table.visibility),
]);

// Items in a collection — product FK intentionally omitted (repo-specific)
export const collectionItems = sqliteTable("collection_items", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  collectionId: integer("collection_id").notNull().references(() => collections.id, { onDelete: "cascade" }),
  // productId column (filamentId, resinId, machineId) added by each consuming repo
  note: text("note"),
  sortOrder: integer("sort_order").default(0).notNull(),
  addedAt: integer("added_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
}, (table) => [
  index("collection_items_collection_idx").on(table.collectionId),
]);

// Users can save/favorite other users' public collections
export const collectionFavorites = sqliteTable("collection_favorites", {
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  collectionId: integer("collection_id").notNull().references(() => collections.id, { onDelete: "cascade" }),
  createdAt: integer("created_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
}, (table) => [
  primaryKey({ columns: [table.userId, table.collectionId] }),
]);

// ==================== RELATIONS ====================

export const collectionsRelations = relations(collections, ({ one, many }) => ({
  user: one(users, { fields: [collections.userId], references: [users.id] }),
  items: many(collectionItems),
  favorites: many(collectionFavorites),
}));

export const collectionItemsRelations = relations(collectionItems, ({ one }) => ({
  collection: one(collections, { fields: [collectionItems.collectionId], references: [collections.id] }),
}));

export const collectionFavoritesRelations = relations(collectionFavorites, ({ one }) => ({
  user: one(users, { fields: [collectionFavorites.userId], references: [users.id] }),
  collection: one(collections, { fields: [collectionFavorites.collectionId], references: [collections.id] }),
}));

// ==================== TYPE EXPORTS ====================

export type Collection = typeof collections.$inferSelect;
export type NewCollection = typeof collections.$inferInsert;
export type CollectionItem = typeof collectionItems.$inferSelect;
export type NewCollectionItem = typeof collectionItems.$inferInsert;
export type CollectionFavorite = typeof collectionFavorites.$inferSelect;
