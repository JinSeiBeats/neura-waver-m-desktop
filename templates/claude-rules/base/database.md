# Database Rules

## Architecture
- Each app has its own SQLite database (separate files, separate schemas)
- Shared tables (users, posts, collections, etc.) MUST be identical across all 4 apps
- App-specific tables (products, reviews, offers) differ per app

## Shared Tables
users, accounts, sessions, verificationTokens, authenticators, posts, comments, votes, commentVotes, postReports, commentReports, collections, collectionItems, collectionFavorites, moderationLogs, moderationActions, userClasses, userClassPermissions, userClassAssignments, partnerOutreach, seoAudits, seoAuditPages, notifications, railwayDeployEvents, emailAccounts, emailMessages, emailSyncState

## App-Specific Tables
- FinderFinder: finderApps
- FilamentFinder: filaments, filamentReviews, filamentOffers, filamentFavorites, shopSources
- MachineFinder: machines, machineReviews, machineOffers, machineFavorites, shopSources
- ResinFinder: resins, resinReviews, resinOffers, resinFavorites, shopSources

## Migration Workflow
- Generate: `pnpm turbo db:generate --filter=<app>`
- Push: `pnpm turbo db:push --filter=<app>`
- Shared table changes require matching migrations in ALL 4 apps
- Never modify existing migration files — create new ones

## FinderFinder Special Cases
- No reviews, no offers, no product favorites — only collectionFavorites
- Roles: `["user", "moderator", "admin"]` (no super_admin, no manufacturer)
- Permission key: `management.finders`
