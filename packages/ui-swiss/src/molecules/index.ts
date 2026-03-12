/**
 * Swiss/Minimalist Molecule Components
 * @module packages/ui-swiss/molecules
 */

// Card
export {
  Card,
  CardTitle,
  CardSubtitle,
  CardDescription,
  CardContent,
  CardFooter,
  cardVariants,
} from './Card';
export type { SwissCardProps } from './Card';

// Dialog
export {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogBody,
  DialogFooter,
  dialogOverlayVariants,
  dialogContentVariants,
} from './Dialog';
export type {
  SwissDialogProps,
  DialogTriggerProps,
  SwissDialogContentProps,
} from './Dialog';

// Menu
export {
  Menu,
  MenuTrigger,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuLabel,
  MenuGroup,
  menuVariants,
  menuItemVariants,
} from './Menu';
export type {
  SwissMenuProps,
  MenuTriggerProps,
  SwissMenuContentProps,
  SwissMenuItemProps,
} from './Menu';

// Select
export {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
  SelectSeparator,
  SelectLabel,
  selectTriggerVariants,
  selectContentVariants,
  selectItemVariants,
} from './Select';
export type {
  SwissSelectProps,
  SwissSelectTriggerProps,
  SwissSelectValueProps,
  SwissSelectContentProps,
  SwissSelectItemProps,
} from './Select';

// Tabs
export {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
  tabsListVariants,
  tabTriggerVariants,
  tabContentVariants,
} from './Tabs';
export type {
  SwissTabsProps,
  SwissTabsListProps,
  SwissTabsTriggerProps,
  SwissTabsContentProps,
} from './Tabs';

// Alert
export {
  Alert,
  AlertTitle,
  AlertDescription,
  AlertActions,
  alertVariants,
} from './Alert';
export type { SwissAlertProps } from './Alert';

// Accordion
export {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
  accordionVariants,
  accordionItemVariants,
  accordionTriggerVariants,
  accordionContentVariants,
} from './Accordion';
export type {
  SwissAccordionProps,
  SwissAccordionItemProps,
  SwissAccordionTriggerProps,
  SwissAccordionContentProps,
} from './Accordion';

// Breadcrumb
export {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
  BreadcrumbEllipsis,
  breadcrumbVariants,
  breadcrumbItemVariants,
} from './Breadcrumb';
export type {
  SwissBreadcrumbProps,
  SwissBreadcrumbLinkProps,
  SwissBreadcrumbSeparatorProps,
} from './Breadcrumb';

// Navigation
export {
  Navigation,
  NavigationContainer,
  NavigationBrand,
  NavigationList,
  NavigationItem,
  NavigationActions,
  NavigationSeparator,
  NavigationToggle,
  NavigationMobileMenu,
  navigationVariants,
  navigationItemVariants,
} from './Navigation';
export type {
  SwissNavigationProps,
  SwissNavigationBrandProps,
  SwissNavigationItemProps,
  SwissNavigationToggleProps,
  SwissNavigationMobileMenuProps,
} from './Navigation';

// Footer
export {
  Footer,
  FooterContainer,
  FooterGrid,
  FooterSection,
  FooterTitle,
  FooterList,
  FooterLink,
  FooterBottom,
  FooterCopyright,
  FooterSocialLinks,
  FooterSocialLink,
  footerVariants,
} from './Footer';
export type {
  SwissFooterProps,
  SwissFooterGridProps,
  SwissFooterLinkProps,
  SwissFooterSocialLinkProps,
} from './Footer';

// DataGrid
export {
  DataGrid,
  DataGridHeader,
  DataGridBody,
  DataGridFooter,
  DataGridRow,
  DataGridHeaderCell,
  DataGridCell,
  DataGridEmpty,
  DataGridPagination,
  dataGridVariants,
  dataGridHeaderCellVariants,
  dataGridCellVariants,
  dataGridRowVariants,
} from './DataGrid';
export type {
  SwissDataGridProps,
  SwissDataGridRowProps,
  SwissDataGridHeaderCellProps,
  SwissDataGridCellProps,
  SwissDataGridEmptyProps,
  SwissDataGridPaginationProps,
} from './DataGrid';
