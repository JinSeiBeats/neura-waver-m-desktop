/**
 * @mw/shared-lib — Advertising schema
 *
 * Tables: adBanners, bannerTracking, bannerPageConfig, bannerSlotAssignments
 * Shared across all finder repos + ETD.
 */
import { sqliteTable, text, integer, index, uniqueIndex } from "drizzle-orm/sqlite-core";
import { relations, sql } from "drizzle-orm";
import { users } from "./auth";

// ==================== AD BANNERS ====================

export const adBanners = sqliteTable("ad_banners", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  imageUrl: text("image_url").notNull(),
  targetUrl: text("target_url").notNull(),
  position: text("position", {
    enum: ["sidebar_top", "sidebar_mid", "sidebar_bottom", "content_between", "mobile_banner"]
  }).notNull(),
  width: integer("width"),
  height: integer("height"),
  altText: text("alt_text"),
  // Tracking
  impressions: integer("impressions").default(0).notNull(),
  clicks: integer("clicks").default(0).notNull(),
  // Scheduling
  isActive: integer("is_active", { mode: "boolean" }).default(true).notNull(),
  startDate: integer("start_date", { mode: "timestamp" }),
  endDate: integer("end_date", { mode: "timestamp" }),
  // Priority for multiple banners in same position
  priority: integer("priority").default(0).notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
}, (table) => [
  index("ad_banners_position_idx").on(table.position),
  index("ad_banners_active_idx").on(table.isActive),
]);

// Banner impression/click tracking for detailed analytics
export const bannerTracking = sqliteTable("banner_tracking", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  bannerId: integer("banner_id").notNull().references(() => adBanners.id, { onDelete: "cascade" }),
  eventType: text("event_type", { enum: ["impression", "click"] }).notNull(),
  userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
  sessionId: text("session_id"),
  ipHash: text("ip_hash"),
  userAgent: text("user_agent"),
  referrer: text("referrer"),
  pageUrl: text("page_url"),
  createdAt: integer("created_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
}, (table) => [
  index("banner_tracking_banner_idx").on(table.bannerId),
  index("banner_tracking_event_idx").on(table.eventType),
  index("banner_tracking_date_idx").on(table.createdAt),
]);

// ==================== BANNER PAGE PLACEMENT CONFIG ====================

export const bannerPageConfig = sqliteTable("banner_page_config", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  pageKey: text("page_key").notNull(),
  position: text("position", {
    enum: ["sidebar_top", "sidebar_mid", "sidebar_bottom", "content_between", "mobile_banner"]
  }).notNull(),
  mode: text("mode", { enum: ["auto", "manual"] }).default("auto").notNull(),
  maxSlots: integer("max_slots").default(2).notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
}, (table) => [
  uniqueIndex("banner_page_config_unique").on(table.pageKey, table.position),
  index("banner_page_config_page_idx").on(table.pageKey),
]);

// Manual slot assignments: which banner goes in which slot on which page
export const bannerSlotAssignments = sqliteTable("banner_slot_assignments", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  pageKey: text("page_key").notNull(),
  position: text("position", {
    enum: ["sidebar_top", "sidebar_mid", "sidebar_bottom", "content_between", "mobile_banner"]
  }).notNull(),
  slotNumber: integer("slot_number").notNull(),
  bannerId: integer("banner_id").notNull().references(() => adBanners.id, { onDelete: "cascade" }),
  createdAt: integer("created_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
}, (table) => [
  uniqueIndex("banner_slot_unique").on(table.pageKey, table.position, table.slotNumber),
  index("banner_slot_page_idx").on(table.pageKey, table.position),
]);

// ==================== RELATIONS ====================

export const adBannersRelations = relations(adBanners, ({ many }) => ({
  tracking: many(bannerTracking),
  slotAssignments: many(bannerSlotAssignments),
}));

export const bannerTrackingRelations = relations(bannerTracking, ({ one }) => ({
  banner: one(adBanners, { fields: [bannerTracking.bannerId], references: [adBanners.id] }),
  user: one(users, { fields: [bannerTracking.userId], references: [users.id] }),
}));

export const bannerPageConfigRelations = relations(bannerPageConfig, ({}) => ({}));

export const bannerSlotAssignmentsRelations = relations(bannerSlotAssignments, ({ one }) => ({
  banner: one(adBanners, { fields: [bannerSlotAssignments.bannerId], references: [adBanners.id] }),
}));

// ==================== TYPE EXPORTS ====================

export type AdBanner = typeof adBanners.$inferSelect;
export type NewAdBanner = typeof adBanners.$inferInsert;
export type BannerTracking = typeof bannerTracking.$inferSelect;
export type NewBannerTracking = typeof bannerTracking.$inferInsert;
export type BannerPosition = "sidebar_top" | "sidebar_mid" | "sidebar_bottom" | "content_between" | "mobile_banner";
export type BannerPageConfig = typeof bannerPageConfig.$inferSelect;
export type NewBannerPageConfig = typeof bannerPageConfig.$inferInsert;
export type BannerSlotAssignment = typeof bannerSlotAssignments.$inferSelect;
export type NewBannerSlotAssignment = typeof bannerSlotAssignments.$inferInsert;
