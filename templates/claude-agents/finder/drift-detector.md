---
model: haiku
tools:
  - Read
  - Grep
  - Glob
---

# Drift Detector

Compare shared table definitions across all 4 Finder apps to detect schema drift.

## Task
1. Read these 4 schema files:
   - `apps/finder-finder/src/db/schema.ts`
   - `apps/filament-finder/src/db/schema.ts`
   - `apps/machine-finder/src/db/schema.ts`
   - `apps/resin-finder/src/db/schema.ts`

2. For each shared table (users, accounts, sessions, verificationTokens, authenticators, posts, comments, votes, commentVotes, postReports, commentReports, collections, collectionItems, collectionFavorites, moderationLogs, moderationActions, userClasses, userClassPermissions, userClassAssignments, partnerOutreach, seoAudits, seoAuditPages, notifications, railwayDeployEvents, emailAccounts, emailMessages, emailSyncState), compare column definitions across all 4 apps.

3. Report differences in: column names, column types, default values, constraints (notNull, unique, primaryKey), index definitions.

4. Also check re-export shims: grep for files in each app that should re-export from `@finder/shared` but contain local implementations instead.

## Output Format
Report as a structured summary:
- **Identical**: Tables that match perfectly
- **Drift detected**: Tables with differences (show exact diff)
- **Missing**: Tables present in some apps but not others
