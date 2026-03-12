# Admin Panel Development

## Overview
The admin panel provides management interfaces for products, users, content moderation, analytics, and developer tools. Most admin components are shared across apps (in packages/shared), while product-specific admin pages live in each app's directory.

## Architecture

### File Structure
```
packages/shared/src/components/admin/
  ├── admin-layout.tsx           # Shared admin layout wrapper
  ├── admin-sidebar.tsx          # Sidebar component (config-driven)
  ├── user-management/           # User CRUD, role assignment
  ├── content-moderation/        # Post/comment moderation
  ├── analytics/                 # Dashboard analytics components
  ├── collections-admin/         # Collection management
  ├── email-admin/               # Email contact management
  ├── partner-outreach/          # Partner outreach tracking
  ├── devtools/                  # Developer tools (Railway, logs)
  └── user-classes/              # Permission class management

apps/<app>/src/app/[locale]/admin/
  ├── layout.tsx                 # Admin auth guard + layout
  ├── page.tsx                   # Admin dashboard
  ├── sidebar-config.ts          # App-specific sidebar items
  ├── products/                  # Product CRUD (app-specific)
  │   ├── page.tsx
  │   └── [id]/page.tsx
  ├── reviews/                   # Review moderation (not in FinderFinder)
  ├── offers/                    # Offer management (not in FinderFinder)
  ├── scrapers/                  # Scraper management (not in FinderFinder)
  └── devtools/
      ├── railway/page.tsx       # Railway service monitoring
      └── ...
```

## Access Control

### Role-Based Access
Each app defines user roles in its schema:
- **FinderFinder**: `["user", "moderator", "admin"]`
- **Other apps**: `["user", "moderator", "admin", "super_admin", "manufacturer"]`

### Auth Guard (layout.tsx)
Every admin route is protected by the admin layout:
```typescript
// apps/<app>/src/app/[locale]/admin/layout.tsx
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function AdminLayout({ children }) {
  const session = await auth();

  if (!session?.user) {
    redirect("/auth/signin");
  }

  // Check admin role
  const isAdmin = session.user.role === "admin" || session.user.role === "super_admin";
  if (!isAdmin) {
    redirect("/");
  }

  return <AdminLayoutWrapper>{children}</AdminLayoutWrapper>;
}
```

### Permission System
Beyond roles, a dynamic permission system allows fine-grained access:

**Tables involved:**
- `userClasses` -- Named permission groups (e.g., "Content Moderator", "Product Manager")
- `userClassPermissions` -- Permission keys assigned to classes (e.g., "management.machines")
- `userClassAssignments` -- Users assigned to classes

**Permission keys by domain:**
```
management.<product>    -- Product CRUD (management.machines, management.filaments, etc.)
management.users        -- User management
management.content      -- Content moderation (posts, comments)
management.collections  -- Collection management
management.email        -- Email contact management
management.partners     -- Partner outreach
analytics.dashboard     -- View analytics dashboard
analytics.detailed      -- View detailed analytics
devtools.railway        -- Railway service monitoring
devtools.scrapers       -- Scraper management
devtools.logs           -- System log viewer
```

### Auth Helper Functions
```typescript
// Require admin role (admins bypass all permissions)
import { requireAdmin } from "@/lib/admin-auth";
await requireAdmin(); // Throws if not admin

// Require super_admin role (MachineFinder, FilamentFinder, ResinFinder only)
import { requireSuperAdmin } from "@/lib/admin-auth";
await requireSuperAdmin(); // Throws if not super_admin

// Require specific permission (or admin role)
import { requirePermission } from "@/lib/admin-auth";
await requirePermission("management.machines"); // Admins always pass

// Check permission without throwing
import { hasPermission } from "@/lib/admin-auth";
const canManage = await hasPermission("management.machines");
```

**Important:** In FinderFinder, the highest role is "admin" (no "super_admin"). The `requireSuperAdmin()` function is not used in FinderFinder. The `requireAdmin()` function checks for role === "admin".

## Sidebar Configuration
Each app defines its admin sidebar items:

```typescript
// apps/<app>/src/app/[locale]/admin/sidebar-config.ts
import { type SidebarItem } from "@finder/shared/components/admin";

export const sidebarItems: SidebarItem[] = [
  {
    label: "Dashboard",
    href: "/admin",
    icon: "LayoutDashboard",
  },
  {
    label: "Products",
    href: "/admin/products",
    icon: "Package",
    permission: "management.machines", // Only shown if user has this permission
  },
  {
    label: "Reviews",
    href: "/admin/reviews",
    icon: "Star",
    permission: "management.machines",
    // Not present in FinderFinder's sidebar config
  },
  {
    label: "Users",
    href: "/admin/users",
    icon: "Users",
    permission: "management.users",
  },
  // ... more items
];
```

## Adding a New Admin Page

### Step 1: Create the Page Component
For shared admin features:
```typescript
// packages/shared/src/components/admin/my-feature/my-feature-admin.tsx
"use client";
import { useTranslations } from "next-intl";

export function MyFeatureAdmin({ data }: { data: MyFeatureData[] }) {
  const t = useTranslations("admin");
  return (
    <div>
      <h1>{t("myFeature.title")}</h1>
      {/* Admin UI here */}
    </div>
  );
}
```

### Step 2: Create the Route Page
```typescript
// apps/<app>/src/app/[locale]/admin/my-feature/page.tsx
import { requirePermission } from "@/lib/admin-auth";
import { MyFeatureAdmin } from "@finder/shared/components/admin/my-feature";
import { getMyFeatureData } from "@/db/queries/my-feature-queries";

export default async function MyFeatureAdminPage() {
  await requirePermission("management.my-feature");
  const data = await getMyFeatureData();
  return <MyFeatureAdmin data={data} />;
}
```

### Step 3: Add Server Actions
```typescript
// apps/<app>/src/actions/my-feature-actions.ts (or packages/shared if shared)
"use server";
import { requirePermission } from "@/lib/admin-auth";

export async function updateMyFeature(id: string, data: UpdateData) {
  await requirePermission("management.my-feature");
  // ... perform update
}
```

### Step 4: Add Sidebar Entry
```typescript
// apps/<app>/src/app/[locale]/admin/sidebar-config.ts
{
  label: "My Feature",
  href: "/admin/my-feature",
  icon: "Settings",
  permission: "management.my-feature",
},
```

### Step 5: Add Translations
```json
// packages/shared/messages/en.json
{
  "admin": {
    "myFeature": {
      "title": "My Feature Management",
      "description": "Manage my feature settings"
    }
  }
}
```

## Product-Specific Admin Pages
Product CRUD pages are always app-specific because they reference product-specific fields:

```typescript
// apps/machine-finder/src/app/[locale]/admin/products/page.tsx
import { requirePermission } from "@/lib/admin-auth";
import { db } from "@/db";
import { machines } from "@/db/schema"; // Direct import OK in app-specific code

export default async function ProductsAdminPage() {
  await requirePermission("management.machines");
  const allMachines = await db.select().from(machines);
  return <ProductsTable products={allMachines} />;
}
```

## Admin UI Patterns

### Data Tables
Use shared DataTable component for consistent admin lists:
```typescript
import { DataTable } from "@finder/shared/components/admin/data-table";
```

### Forms
Use shared form components with react-hook-form + zod validation:
```typescript
import { AdminForm } from "@finder/shared/components/admin/admin-form";
```

### Confirmation Dialogs
Use shared confirmation dialog for destructive actions:
```typescript
import { ConfirmDialog } from "@finder/shared/components/admin/confirm-dialog";
```

## Best Practices
1. **Always check permissions** -- Use `requirePermission()` or `requireAdmin()` in every admin page and action
2. **Shared components, app-specific pages** -- Admin UI components go in packages/shared; route pages go in apps/<app>
3. **Server-side auth only** -- Never rely on client-side permission checks alone
4. **Log admin actions** -- Important changes (user role changes, product deletions) should be logged
5. **Use translations** -- All admin labels should be translatable (even if only en/de for now)
6. **Sidebar reflects permissions** -- Only show sidebar items the user has permission to access
7. **FinderFinder differences** -- Remember: no reviews, no offers, no manufacturer role, "admin" is highest role
8. **Test with non-admin users** -- Verify permission checks actually block unauthorized access
