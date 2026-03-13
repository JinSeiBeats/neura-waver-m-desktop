/**
 * @mw/shared-lib — Community schema
 *
 * Tables: posts, postImages, comments, votes, follows, groups, groupMembers,
 *         groupPosts, notifications, pointTransactions, badges, userBadges, reports
 *
 * GENERIC: No product-specific foreign keys (filamentId, etc.).
 * Each consuming repo extends posts/comments with product-specific references
 * in their own schema files.
 */
import { sqliteTable, text, integer, index, uniqueIndex, primaryKey } from "drizzle-orm/sqlite-core";
import { relations, sql } from "drizzle-orm";
import { users } from "./auth";
import { categories } from "./categories";

// ==================== POSTS ====================

export const posts = sqliteTable("posts", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  // productId is intentionally omitted — product-specific FK added by each repo
  categoryId: integer("category_id").references(() => categories.id, { onDelete: "set null" }),
  type: text("type", {
    enum: ["discussion", "question", "showcase", "image", "review", "blog"]
  }).default("discussion").notNull(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  imageUrls: text("image_urls", { mode: "json" }).$type<string[]>().default([]),
  tags: text("tags", { mode: "json" }).$type<string[]>().default([]),
  // Reddit-style voting
  upvotes: integer("upvotes").default(0).notNull(),
  downvotes: integer("downvotes").default(0).notNull(),
  score: integer("score").default(0).notNull(),
  commentCount: integer("comment_count").default(0).notNull(),
  isPinned: integer("is_pinned", { mode: "boolean" }).default(false).notNull(),
  isLocked: integer("is_locked", { mode: "boolean" }).default(false).notNull(),
  isAnswered: integer("is_answered", { mode: "boolean" }).default(false).notNull(),
  readingTimeMinutes: integer("reading_time_minutes"),
  createdAt: integer("created_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
}, (table) => [
  index("posts_user_idx").on(table.userId),
  index("posts_category_idx").on(table.categoryId),
  index("posts_type_idx").on(table.type),
  index("posts_score_idx").on(table.score),
  index("posts_created_idx").on(table.createdAt),
]);

// Post Images with metadata (for showcase/image posts)
export const postImages = sqliteTable("post_images", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  postId: integer("post_id").notNull().references(() => posts.id, { onDelete: "cascade" }),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  imageUrl: text("image_url").notNull(),
  thumbnailUrl: text("thumbnail_url"),
  caption: text("caption"),
  // productId is intentionally omitted — product-specific FK added by each repo
  printerUsed: text("printer_used"),
  sortOrder: integer("sort_order").default(0).notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
}, (table) => [
  index("post_images_post_idx").on(table.postId),
]);

// ==================== COMMENTS ====================

export const comments = sqliteTable("comments", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  postId: integer("post_id").references(() => posts.id, { onDelete: "cascade" }),
  // product-specific review/profile FKs omitted — each repo adds its own
  parentId: integer("parent_id"), // Self-reference for nested comments (max 2 levels)
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  content: text("content").notNull(),
  // Reddit-style voting
  upvotes: integer("upvotes").default(0).notNull(),
  downvotes: integer("downvotes").default(0).notNull(),
  score: integer("score").default(0).notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
}, (table) => [
  index("comments_post_idx").on(table.postId),
  index("comments_parent_idx").on(table.parentId),
  index("comments_user_idx").on(table.userId),
  index("comments_score_idx").on(table.score),
]);

// ==================== VOTES ====================

export const votes = sqliteTable("votes", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  postId: integer("post_id").references(() => posts.id, { onDelete: "cascade" }),
  commentId: integer("comment_id").references(() => comments.id, { onDelete: "cascade" }),
  // product-specific review FK omitted — each repo adds its own
  value: integer("value").notNull(), // +1 for upvote, -1 for downvote
  createdAt: integer("created_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
}, (table) => [
  index("votes_user_idx").on(table.userId),
  index("votes_post_idx").on(table.postId),
  index("votes_comment_idx").on(table.commentId),
  uniqueIndex("votes_user_post_idx").on(table.userId, table.postId),
  uniqueIndex("votes_user_comment_idx").on(table.userId, table.commentId),
]);

// ==================== FOLLOWS ====================

export const follows = sqliteTable("follows", {
  followerId: text("follower_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  followingId: text("following_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  createdAt: integer("created_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
}, (table) => [
  primaryKey({ columns: [table.followerId, table.followingId] }),
]);

// ==================== GROUPS ====================

export const groups = sqliteTable("groups", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description"),
  imageUrl: text("image_url"),
  memberCount: integer("member_count").default(0).notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
}, (table) => [
  index("groups_slug_idx").on(table.slug),
]);

export const groupMembers = sqliteTable("group_members", {
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  groupId: integer("group_id").notNull().references(() => groups.id, { onDelete: "cascade" }),
  role: text("role", { enum: ["member", "admin"] }).default("member").notNull(),
  joinedAt: integer("joined_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
}, (table) => [
  primaryKey({ columns: [table.userId, table.groupId] }),
]);

export const groupPosts = sqliteTable("group_posts", {
  postId: integer("post_id").notNull().references(() => posts.id, { onDelete: "cascade" }),
  groupId: integer("group_id").notNull().references(() => groups.id, { onDelete: "cascade" }),
}, (table) => [
  primaryKey({ columns: [table.postId, table.groupId] }),
]);

// ==================== NOTIFICATIONS ====================

export const notifications = sqliteTable("notifications", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  type: text("type").notNull(), // Generic — each repo defines its own enum values
  referenceId: integer("reference_id"),
  referenceType: text("reference_type"),
  message: text("message").notNull(),
  read: integer("read", { mode: "boolean" }).default(false).notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
}, (table) => [
  index("notifications_user_idx").on(table.userId),
  index("notifications_read_idx").on(table.read),
]);

// ==================== GAMIFICATION ====================

export const pointTransactions = sqliteTable("point_transactions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  amount: integer("amount").notNull(), // Can be negative
  reason: text("reason").notNull(), // Generic — each repo defines its own enum values
  referenceId: integer("reference_id"),
  createdAt: integer("created_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
}, (table) => [
  index("points_user_idx").on(table.userId),
]);

export const badges = sqliteTable("badges", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description"),
  imageUrl: text("image_url"),
  requirement: text("requirement", { mode: "json" }).$type<{
    type: string;
    value: number;
  }>(),
});

export const userBadges = sqliteTable("user_badges", {
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  badgeId: integer("badge_id").notNull().references(() => badges.id, { onDelete: "cascade" }),
  awardedAt: integer("awarded_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
}, (table) => [
  primaryKey({ columns: [table.userId, table.badgeId] }),
]);

// ==================== MODERATION ====================

export const reports = sqliteTable("reports", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  reporterId: text("reporter_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  contentType: text("content_type", { enum: ["post", "comment", "review", "user"] }).notNull(),
  contentId: integer("content_id").notNull(),
  reason: text("reason").notNull(),
  status: text("status", { enum: ["pending", "reviewed", "resolved", "dismissed"] }).default("pending").notNull(),
  moderatorId: text("moderator_id").references(() => users.id, { onDelete: "set null" }),
  moderatorNote: text("moderator_note"),
  createdAt: integer("created_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
  resolvedAt: integer("resolved_at", { mode: "timestamp" }),
}, (table) => [
  index("reports_status_idx").on(table.status),
  index("reports_reporter_idx").on(table.reporterId),
]);

// ==================== COMMUNITY RELATIONS ====================

export const postsRelations = relations(posts, ({ one, many }) => ({
  user: one(users, { fields: [posts.userId], references: [users.id] }),
  category: one(categories, { fields: [posts.categoryId], references: [categories.id] }),
  images: many(postImages),
  comments: many(comments),
  votes: many(votes),
  groupPosts: many(groupPosts),
}));

export const postImagesRelations = relations(postImages, ({ one }) => ({
  post: one(posts, { fields: [postImages.postId], references: [posts.id] }),
  user: one(users, { fields: [postImages.userId], references: [users.id] }),
}));

export const commentsRelations = relations(comments, ({ one, many }) => ({
  post: one(posts, { fields: [comments.postId], references: [posts.id] }),
  parent: one(comments, { fields: [comments.parentId], references: [comments.id], relationName: "replies" }),
  replies: many(comments, { relationName: "replies" }),
  user: one(users, { fields: [comments.userId], references: [users.id] }),
  votes: many(votes),
}));

export const votesRelations = relations(votes, ({ one }) => ({
  user: one(users, { fields: [votes.userId], references: [users.id] }),
  post: one(posts, { fields: [votes.postId], references: [posts.id] }),
  comment: one(comments, { fields: [votes.commentId], references: [comments.id] }),
}));

export const followsRelations = relations(follows, ({ one }) => ({
  follower: one(users, { fields: [follows.followerId], references: [users.id], relationName: "following" }),
  following: one(users, { fields: [follows.followingId], references: [users.id], relationName: "followers" }),
}));

export const groupsRelations = relations(groups, ({ many }) => ({
  members: many(groupMembers),
  posts: many(groupPosts),
}));

export const groupMembersRelations = relations(groupMembers, ({ one }) => ({
  user: one(users, { fields: [groupMembers.userId], references: [users.id] }),
  group: one(groups, { fields: [groupMembers.groupId], references: [groups.id] }),
}));

export const groupPostsRelations = relations(groupPosts, ({ one }) => ({
  post: one(posts, { fields: [groupPosts.postId], references: [posts.id] }),
  group: one(groups, { fields: [groupPosts.groupId], references: [groups.id] }),
}));

export const notificationsRelations = relations(notifications, ({ one }) => ({
  user: one(users, { fields: [notifications.userId], references: [users.id] }),
}));

export const pointTransactionsRelations = relations(pointTransactions, ({ one }) => ({
  user: one(users, { fields: [pointTransactions.userId], references: [users.id] }),
}));

export const badgesRelations = relations(badges, ({ many }) => ({
  userBadges: many(userBadges),
}));

export const userBadgesRelations = relations(userBadges, ({ one }) => ({
  user: one(users, { fields: [userBadges.userId], references: [users.id] }),
  badge: one(badges, { fields: [userBadges.badgeId], references: [badges.id] }),
}));

export const reportsRelations = relations(reports, ({ one }) => ({
  reporter: one(users, { fields: [reports.reporterId], references: [users.id], relationName: "reportsMade" }),
  moderator: one(users, { fields: [reports.moderatorId], references: [users.id], relationName: "reportsModerated" }),
}));

// ==================== TYPE EXPORTS ====================

export type Post = typeof posts.$inferSelect;
export type NewPost = typeof posts.$inferInsert;
export type PostImage = typeof postImages.$inferSelect;
export type NewPostImage = typeof postImages.$inferInsert;
export type Comment = typeof comments.$inferSelect;
export type NewComment = typeof comments.$inferInsert;
export type Vote = typeof votes.$inferSelect;
export type NewVote = typeof votes.$inferInsert;
export type Follow = typeof follows.$inferSelect;
export type Group = typeof groups.$inferSelect;
export type GroupMember = typeof groupMembers.$inferSelect;
export type Notification = typeof notifications.$inferSelect;
export type NewNotification = typeof notifications.$inferInsert;
export type PointTransaction = typeof pointTransactions.$inferSelect;
export type Badge = typeof badges.$inferSelect;
export type NewBadge = typeof badges.$inferInsert;
export type UserBadge = typeof userBadges.$inferSelect;
export type Report = typeof reports.$inferSelect;
export type NewReport = typeof reports.$inferInsert;
