/**
 * @mw/shared-lib — Shared database schema barrel export
 *
 * Re-exports all generic (non-product-specific) tables, relations, and types.
 * Consuming repos import from "@mw/shared-lib/db/schema" and extend with
 * their own product-specific tables (filaments, resins, machines, etc.).
 */

// Auth (NextAuth compatible)
export {
  users,
  accounts,
  sessions,
  verificationTokens,
  usersRelations,
  accountsRelations,
  sessionsRelations,
} from "./auth";
export type {
  User,
  NewUser,
  Account,
  NewAccount,
  Session,
  VerificationToken,
} from "./auth";

// Categories (subreddit-style)
export {
  categories,
  categorySubscriptions,
  categoriesRelations,
  categorySubscriptionsRelations,
} from "./categories";
export type {
  Category,
  NewCategory,
  CategorySubscription,
} from "./categories";

// Community (posts, comments, votes, groups, badges, etc.)
export {
  posts,
  postImages,
  comments,
  votes,
  follows,
  groups,
  groupMembers,
  groupPosts,
  notifications,
  pointTransactions,
  badges,
  userBadges,
  reports,
  postsRelations,
  postImagesRelations,
  commentsRelations,
  votesRelations,
  followsRelations,
  groupsRelations,
  groupMembersRelations,
  groupPostsRelations,
  notificationsRelations,
  pointTransactionsRelations,
  badgesRelations,
  userBadgesRelations,
  reportsRelations,
} from "./community";
export type {
  Post,
  NewPost,
  PostImage,
  NewPostImage,
  Comment,
  NewComment,
  Vote,
  NewVote,
  Follow,
  Group,
  GroupMember,
  Notification,
  NewNotification,
  PointTransaction,
  Badge,
  NewBadge,
  UserBadge,
  Report,
  NewReport,
} from "./community";

// Collections
export {
  collections,
  collectionItems,
  collectionFavorites,
  collectionsRelations,
  collectionItemsRelations,
  collectionFavoritesRelations,
} from "./collections";
export type {
  Collection,
  NewCollection,
  CollectionItem,
  NewCollectionItem,
  CollectionFavorite,
} from "./collections";

// Admin (userClasses, permissions, audit log, user notes)
export {
  userClasses,
  userClassPermissions,
  userClassAssignments,
  adminPermissions,
  adminAuditLog,
  adminUserNotes,
  userClassesRelations,
  userClassPermissionsRelations,
  userClassAssignmentsRelations,
  adminPermissionsRelations,
  adminAuditLogRelations,
  adminUserNotesRelations,
} from "./admin";
export type {
  UserClass,
  NewUserClass,
  UserClassPermission,
  UserClassAssignment,
  AdminPermission,
  NewAdminPermission,
  AuditLogEntry,
  UserNote,
} from "./admin";

// Ads (banners, tracking, page config, slot assignments)
export {
  adBanners,
  bannerTracking,
  bannerPageConfig,
  bannerSlotAssignments,
  adBannersRelations,
  bannerTrackingRelations,
  bannerPageConfigRelations,
  bannerSlotAssignmentsRelations,
} from "./ads";
export type {
  AdBanner,
  NewAdBanner,
  BannerTracking,
  NewBannerTracking,
  BannerPosition,
  BannerPageConfig,
  NewBannerPageConfig,
  BannerSlotAssignment,
  NewBannerSlotAssignment,
} from "./ads";
