/**
 * Material Design 3 Molecule Components
 * @module packages/ui-material/molecules
 */

// Card
export {
  Card,
  CardMedia,
  CardHeader,
  CardTitle,
  CardSubtitle,
  CardContent,
  CardActions,
  cardVariants,
} from './Card';
export type { M3CardProps, CardMediaProps } from './Card';

// Dialog
export {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogBody,
  DialogFooter,
  DialogClose,
  dialogVariants,
  dialogOverlayVariants,
} from './Dialog';
export type { DialogProps, DialogContentProps, DialogTriggerProps, DialogCloseProps } from './Dialog';

// Menu
export {
  Menu,
  MenuTrigger,
  MenuContent,
  MenuItem,
  MenuCheckboxItem,
  MenuDivider,
  MenuLabel,
  MenuGroup,
  menuVariants,
  menuItemVariants,
} from './Menu';
export type { MenuProps, MenuContentProps, MenuItemProps, MenuCheckboxItemProps, MenuTriggerProps } from './Menu';

// Select
export {
  Select,
  selectTriggerVariants,
  selectLabelVariants,
  selectMenuVariants,
  selectOptionVariants,
} from './Select';
export type { SelectProps, SelectOption } from './Select';

// Tabs
export {
  Tabs,
  TabsList,
  Tab,
  TabsContent,
  tabsListVariants,
  tabVariants,
  tabIndicatorVariants,
} from './Tabs';
export type { TabsProps, TabsListProps, TabProps, TabsContentProps } from './Tabs';

// Snackbar
export {
  Snackbar,
  SnackbarProvider,
  useSnackbar,
  snackbarVariants,
} from './Snackbar';
export type { SnackbarProps, SnackbarProviderProps } from './Snackbar';

// NavigationRail
export {
  NavigationRail,
  NavigationRailItem,
  navigationRailVariants,
  railItemVariants,
  railItemIndicatorVariants,
} from './NavigationRail';
export type { NavigationRailProps, NavigationRailItemProps } from './NavigationRail';

// BottomNavigation
export {
  BottomNavigation,
  BottomNavigationItem,
  bottomNavigationVariants,
  bottomNavItemVariants,
  bottomNavIndicatorVariants,
} from './BottomNavigation';
export type { BottomNavigationProps, BottomNavigationItemProps } from './BottomNavigation';

// List
export {
  List,
  ListItem,
  ListItemIcon,
  ListItemAvatar,
  ListItemText,
  ListItemMeta,
  ListDivider,
  ListSubheader,
  listVariants,
  listItemVariants,
} from './List';
export type { ListProps, ListItemProps, ListItemIconProps, ListItemTextProps, ListDividerProps } from './List';

// AppBar
export {
  AppBar,
  BottomAppBar,
  appBarVariants,
  appBarContentVariants,
  appBarTitleVariants,
} from './AppBar';
export type { AppBarProps, BottomAppBarProps } from './AppBar';

// Breadcrumbs
export {
  Breadcrumbs,
  breadcrumbsVariants,
  breadcrumbItemVariants,
  separatorVariants,
} from './Breadcrumbs';
export type { BreadcrumbsProps, BreadcrumbItem } from './Breadcrumbs';
