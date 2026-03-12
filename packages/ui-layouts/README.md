# @mw/ui-layouts

Philosophy-agnostic layout components for dashboards, app shells, marketing pages, and forms. Part of the Master-Weaver UI package ecosystem.

## Installation

```bash
pnpm add @mw/ui-layouts
```

## Features

- **Dashboard Layouts**: Admin, Analytics, Grid, and Monitoring dashboards
- **App Shell Layouts**: Sidebar, TopNav, Stacked, and FullScreen shells
- **Marketing Layouts**: Hero, Feature Grid, Pricing Table, CTA Banner, Footer
- **Form Layouts**: Multi-step forms, Settings pages, Data entry layouts
- **Hooks**: Responsive layout management and state persistence
- **Philosophy-agnostic**: Works with any design system (Material, Fluent, Swiss, etc.)

## Usage

### Basic Import

```tsx
import {
  SidebarShell,
  AdminDashboard,
  HeroSection,
  MultiStepForm
} from '@mw/ui-layouts';
```

### Subpath Imports

For tree-shaking optimization, import from specific subpaths:

```tsx
// Dashboard layouts
import { AdminDashboard, GridDashboard, AnalyticsDashboard, MonitoringDashboard } from '@mw/ui-layouts/dashboard';

// App shell layouts
import { SidebarShell, TopNavShell, StackedShell, FullScreenShell } from '@mw/ui-layouts/app-shell';

// Marketing layouts
import { HeroSection, FeatureGrid, PricingTable, CTABanner, FooterLayout } from '@mw/ui-layouts/marketing';

// Form layouts
import { MultiStepForm, SettingsLayout, DataEntryLayout } from '@mw/ui-layouts/forms';

// Hooks
import { useResponsiveLayout, useLayoutStore } from '@mw/ui-layouts/hooks';
```

## Dashboard Layouts

### AdminDashboard

Full-featured admin dashboard with sidebar, header, and content areas.

```tsx
import { AdminDashboard } from '@mw/ui-layouts/dashboard';

<AdminDashboard
  sidebar={<Navigation />}
  header={<Header />}
  sidebarCollapsible
  defaultCollapsed={false}
>
  <DashboardContent />
</AdminDashboard>
```

### GridDashboard

Flexible grid-based dashboard for widget layouts.

```tsx
import { GridDashboard, GridItem } from '@mw/ui-layouts/dashboard';

<GridDashboard columns={4} gap="1rem">
  <GridItem colSpan={2}>
    <ChartWidget />
  </GridItem>
  <GridItem>
    <StatsWidget />
  </GridItem>
</GridDashboard>
```

### AnalyticsDashboard

Analytics-focused layout with KPI cards and chart sections.

```tsx
import { AnalyticsDashboard, KpiCard, ChartSection } from '@mw/ui-layouts/dashboard';

<AnalyticsDashboard>
  <KpiCard title="Revenue" value="$124,500" change={12.5} />
  <ChartSection title="Monthly Trends">
    <LineChart data={data} />
  </ChartSection>
</AnalyticsDashboard>
```

### MonitoringDashboard

Real-time monitoring with status badges and alerts.

```tsx
import { MonitoringDashboard, ServiceRow, AlertCard } from '@mw/ui-layouts/dashboard';

<MonitoringDashboard
  services={[
    { name: 'API', status: 'healthy', uptime: 99.9 },
    { name: 'Database', status: 'warning', uptime: 98.5 },
  ]}
  alerts={[
    { id: '1', severity: 'warning', message: 'High latency detected' },
  ]}
/>
```

## App Shell Layouts

### SidebarShell

Classic sidebar navigation layout.

```tsx
import { SidebarShell } from '@mw/ui-layouts/app-shell';

<SidebarShell
  sidebar={<SideNav />}
  header={<TopBar />}
  sidebarWidth="280px"
  sidebarCollapsible
>
  <MainContent />
</SidebarShell>
```

### TopNavShell

Top navigation layout for simpler applications.

```tsx
import { TopNavShell } from '@mw/ui-layouts/app-shell';

<TopNavShell
  navigation={<NavBar />}
  fixedHeader
>
  <PageContent />
</TopNavShell>
```

### StackedShell

Stacked layout with header, content, and footer.

```tsx
import { StackedShell } from '@mw/ui-layouts/app-shell';

<StackedShell
  header={<Header />}
  footer={<Footer />}
  fixedHeader
  fixedFooter
>
  <MainContent />
</StackedShell>
```

### FullScreenShell

Edge-to-edge layout for immersive experiences.

```tsx
import { FullScreenShell } from '@mw/ui-layouts/app-shell';

<FullScreenShell
  overlay={<Controls />}
  overlayPosition="bottom"
>
  <FullScreenContent />
</FullScreenShell>
```

## Marketing Layouts

### HeroSection

Landing page hero with title, subtitle, and CTAs.

```tsx
import { HeroSection } from '@mw/ui-layouts/marketing';

<HeroSection
  title="Build Amazing Products"
  subtitle="The complete platform for modern development teams."
  primaryAction={<Button>Get Started</Button>}
  secondaryAction={<Button variant="outline">Learn More</Button>}
  media={<HeroImage />}
  mediaPosition="right"
  background="gradient"
/>
```

### FeatureGrid

Grid of feature highlights with icons and descriptions.

```tsx
import { FeatureGrid } from '@mw/ui-layouts/marketing';

<FeatureGrid
  title="Why Choose Us"
  columns={3}
  features={[
    { icon: <RocketIcon />, title: 'Fast', description: 'Lightning-fast performance' },
    { icon: <ShieldIcon />, title: 'Secure', description: 'Enterprise-grade security' },
    { icon: <ScaleIcon />, title: 'Scalable', description: 'Grows with your needs' },
  ]}
/>
```

### PricingTable

Pricing plans comparison table.

```tsx
import { PricingTable } from '@mw/ui-layouts/marketing';

<PricingTable
  plans={[
    { name: 'Starter', price: '$9', period: '/month', features: ['5 projects', '10GB storage'] },
    { name: 'Pro', price: '$29', period: '/month', features: ['Unlimited projects', '100GB storage'], recommended: true },
    { name: 'Enterprise', price: 'Custom', features: ['Dedicated support', 'SLA'], action: <Button>Contact Sales</Button> },
  ]}
  highlightedPlan={1}
/>
```

### CTABanner

Call-to-action banner with customizable styling.

```tsx
import { CTABanner } from '@mw/ui-layouts/marketing';

<CTABanner
  title="Ready to get started?"
  description="Join thousands of developers building with our platform."
  action={<Button>Sign Up Free</Button>}
  variant="gradient"
/>
```

### FooterLayout

Organized footer with link groups and branding.

```tsx
import { FooterLayout } from '@mw/ui-layouts/marketing';

<FooterLayout
  brand={{ name: 'MyApp', logo: <Logo /> }}
  links={[
    { title: 'Product', items: [{ label: 'Features', href: '/features' }] },
    { title: 'Company', items: [{ label: 'About', href: '/about' }] },
  ]}
  copyright="2024 MyApp Inc."
  social={<SocialLinks />}
/>
```

## Form Layouts

### MultiStepForm

Wizard-style multi-step form with progress indicator.

```tsx
import { MultiStepForm } from '@mw/ui-layouts/forms';

<MultiStepForm
  steps={[
    { title: 'Account', content: <AccountForm /> },
    { title: 'Profile', content: <ProfileForm /> },
    { title: 'Review', content: <ReviewStep /> },
  ]}
  currentStep={currentStep}
  onStepChange={setCurrentStep}
  showStepNav
  allowJump={false}
/>
```

### SettingsLayout

Settings page with section navigation.

```tsx
import { SettingsLayout } from '@mw/ui-layouts/forms';

<SettingsLayout
  sections={[
    { id: 'general', title: 'General', icon: <SettingsIcon />, content: <GeneralSettings /> },
    { id: 'security', title: 'Security', icon: <ShieldIcon />, content: <SecuritySettings /> },
    { id: 'notifications', title: 'Notifications', icon: <BellIcon />, content: <NotificationSettings /> },
  ]}
  activeSection={activeSection}
  onSectionChange={setActiveSection}
/>
```

### DataEntryLayout

Structured data entry form with field groups.

```tsx
import { DataEntryLayout } from '@mw/ui-layouts/forms';

<DataEntryLayout
  title="Create Record"
  description="Fill out the form below to create a new record."
  fieldGroups={[
    { title: 'Basic Info', fields: <BasicInfoFields /> },
    { title: 'Details', fields: <DetailFields /> },
  ]}
  actions={<FormActions />}
/>
```

## Hooks

### useResponsiveLayout

Hook for responsive layout adjustments.

```tsx
import { useResponsiveLayout } from '@mw/ui-layouts/hooks';

function MyComponent() {
  const { breakpoint, isMobile, isTablet, isDesktop, config } = useResponsiveLayout({
    breakpoints: {
      sm: { sidebarVisible: false },
      md: { sidebarVisible: true, sidebarCollapsed: true },
      lg: { sidebarVisible: true, sidebarCollapsed: false },
    },
  });

  return (
    <Layout sidebarVisible={config.sidebarVisible}>
      {/* ... */}
    </Layout>
  );
}
```

### useLayoutStore

Zustand-powered layout state management.

```tsx
import { useLayoutStore } from '@mw/ui-layouts/hooks';

function SidebarToggle() {
  const { sidebarCollapsed, toggleSidebar, setSidebarCollapsed } = useLayoutStore();

  return (
    <button onClick={toggleSidebar}>
      {sidebarCollapsed ? 'Expand' : 'Collapse'}
    </button>
  );
}
```

## API Reference

### Types

```typescript
// Base layout props
interface BaseLayoutProps {
  children: ReactNode;
  className?: string;
  header?: ReactNode;
  footer?: ReactNode;
  breakpoints?: BreakpointConfig;
}

// Dashboard layout props
interface DashboardLayoutProps extends BaseLayoutProps {
  sidebar?: ReactNode;
  sidebarPosition?: 'left' | 'right';
  sidebarCollapsible?: boolean;
  defaultCollapsed?: boolean;
  topNav?: ReactNode;
  breadcrumb?: ReactNode;
}

// App shell layout props
interface AppShellLayoutProps extends BaseLayoutProps {
  navigation?: ReactNode;
  navPosition?: 'left' | 'top' | 'bottom';
  navCollapsible?: boolean;
  defaultNavCollapsed?: boolean;
  fixedHeader?: boolean;
  fixedFooter?: boolean;
}

// Marketing section props
interface MarketingSectionProps {
  children?: ReactNode;
  className?: string;
  background?: 'default' | 'muted' | 'primary' | 'gradient';
  id?: string;
}

// Form layout props
interface FormLayoutProps extends BaseLayoutProps {
  title?: string;
  description?: string;
  actions?: ReactNode;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
}
```

### Exported Components

| Export | Type | Description |
|--------|------|-------------|
| `AdminDashboard` | Component | Full admin dashboard layout |
| `GridDashboard` | Component | Grid-based dashboard |
| `AnalyticsDashboard` | Component | Analytics-focused layout |
| `MonitoringDashboard` | Component | Real-time monitoring layout |
| `SidebarShell` | Component | Sidebar navigation shell |
| `TopNavShell` | Component | Top navigation shell |
| `StackedShell` | Component | Stacked header/footer shell |
| `FullScreenShell` | Component | Full-screen immersive shell |
| `HeroSection` | Component | Landing page hero |
| `FeatureGrid` | Component | Feature highlights grid |
| `PricingTable` | Component | Pricing plans table |
| `CTABanner` | Component | Call-to-action banner |
| `FooterLayout` | Component | Organized footer |
| `MultiStepForm` | Component | Multi-step wizard form |
| `SettingsLayout` | Component | Settings page layout |
| `DataEntryLayout` | Component | Structured data entry |
| `useResponsiveLayout` | Hook | Responsive breakpoint hook |
| `useLayoutStore` | Hook | Layout state management |
| `cn` | Utility | Class name utility |

## Dependencies

- `react` ^18.0.0
- `@mw/ui` - Core UI primitives
- `framer-motion` - Animations
- `lucide-react` - Icons
- `zustand` - State management
- `tailwind-merge` - Class merging

## Related

- [@mw/ui](../ui) - Core UI primitives
- [@mw/ui-material](../ui-material) - Material Design 3 components
- [@mw/ui-fluent](../ui-fluent) - Fluent Design 2 components
- [@mw/ui-swiss](../ui-swiss) - Swiss design components

## License

MIT
