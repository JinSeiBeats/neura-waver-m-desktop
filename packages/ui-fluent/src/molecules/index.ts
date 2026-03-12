/**
 * Fluent Design 2 Molecule Components
 * @module packages/ui-fluent/molecules
 */

// Card
export {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
  cardVariants,
} from './Card';
export type { FluentCardProps } from './Card';

// Dialog
export {
  Dialog,
  DialogSurface,
  DialogTitle,
  DialogContent,
  DialogActions,
  DialogTrigger,
  dialogVariants,
} from './Dialog';
export type {
  FluentDialogProps,
  FluentDialogSurfaceProps,
  FluentDialogTitleProps,
  FluentDialogContentProps,
  FluentDialogActionsProps,
  FluentDialogTriggerProps,
} from './Dialog';

// Menu
export {
  Menu,
  MenuTrigger,
  MenuPopover,
  MenuList,
  MenuItem,
  MenuItemCheckbox,
  MenuDivider,
  MenuGroup,
  menuListVariants,
  menuItemVariants,
} from './Menu';
export type {
  FluentMenuProps,
  FluentMenuTriggerProps,
  FluentMenuPopoverProps,
  FluentMenuListProps,
  FluentMenuItemProps,
  FluentMenuItemCheckboxProps,
  FluentMenuGroupProps,
} from './Menu';

// Select
export {
  Select,
  SelectOption,
  SelectGroup,
  selectTriggerVariants,
  selectListboxVariants,
  selectOptionVariants,
} from './Select';
export type {
  FluentSelectProps,
  FluentSelectOptionProps,
  FluentSelectGroupProps,
} from './Select';

// Tabs
export {
  Tabs,
  TabList,
  Tab,
  TabPanel,
  tabListVariants,
  tabVariants,
} from './Tabs';
export type {
  FluentTabsProps,
  FluentTabListProps,
  FluentTabProps,
  FluentTabPanelProps,
} from './Tabs';

// Alert
export { Alert, AlertAction, alertVariants } from './Alert';
export type { FluentAlertProps, FluentAlertActionProps } from './Alert';

// Accordion
export {
  Accordion,
  AccordionItem,
  AccordionHeader,
  AccordionPanel,
  accordionVariants,
  accordionItemVariants,
  accordionHeaderVariants,
  accordionPanelVariants,
} from './Accordion';
export type {
  FluentAccordionProps,
  FluentAccordionItemProps,
  FluentAccordionHeaderProps,
  FluentAccordionPanelProps,
} from './Accordion';

// Field
export {
  Field,
  FieldGroup,
  ValidationMessage,
  fieldVariants,
  fieldMessageVariants,
} from './Field';
export type {
  FluentFieldProps,
  FluentFieldGroupProps,
  FluentValidationMessageProps,
} from './Field';

// Breadcrumb
export {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbDivider,
  BreadcrumbLink,
  breadcrumbVariants,
  breadcrumbItemVariants,
  breadcrumbDividerVariants,
} from './Breadcrumb';
export type {
  FluentBreadcrumbProps,
  FluentBreadcrumbItemProps,
  FluentBreadcrumbDividerProps,
  FluentBreadcrumbLinkProps,
} from './Breadcrumb';
