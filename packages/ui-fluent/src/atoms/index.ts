/**
 * Fluent Design 2 Atom Components
 * @module packages/ui-fluent/atoms
 */

// Button
export { Button, buttonVariants } from './Button';
export type { FluentButtonProps } from './Button';

// Input
export { Input, inputVariants } from './Input';
export type { FluentInputProps } from './Input';

// Checkbox
export { Checkbox, checkboxVariants } from './Checkbox';
export type { FluentCheckboxProps } from './Checkbox';

// Radio
export {
  Radio,
  RadioGroup,
  RadioGroupItem,
  radioVariants,
} from './Radio';
export type {
  FluentRadioProps,
  FluentRadioGroupProps,
  FluentRadioGroupItemProps,
} from './Radio';

// Switch
export { Switch, switchTrackVariants, switchThumbVariants } from './Switch';
export type { FluentSwitchProps } from './Switch';

// Badge
export {
  Badge,
  CounterBadge,
  PresenceBadge,
  badgeVariants,
} from './Badge';
export type {
  FluentBadgeProps,
  FluentCounterBadgeProps,
  FluentPresenceBadgeProps,
  PresenceStatus,
} from './Badge';

// Avatar
export { Avatar, AvatarGroup, avatarVariants } from './Avatar';
export type { FluentAvatarProps, FluentAvatarGroupProps } from './Avatar';

// Tooltip
export { Tooltip, SimpleTooltip, tooltipVariants } from './Tooltip';
export type { FluentTooltipProps, FluentSimpleTooltipProps } from './Tooltip';

// Spinner
export { Spinner, spinnerVariants } from './Spinner';
export type { FluentSpinnerProps } from './Spinner';

// ProgressBar
export {
  ProgressBar,
  ProgressField,
  progressBarTrackVariants,
  progressBarFillVariants,
} from './ProgressBar';
export type {
  FluentProgressBarProps,
  FluentProgressFieldProps,
} from './ProgressBar';

// Divider
export { Divider, dividerVariants, dividerLineVariants } from './Divider';
export type { FluentDividerProps } from './Divider';

// Link
export { Link, linkVariants } from './Link';
export type { FluentLinkProps } from './Link';

// Label
export { Label, labelVariants } from './Label';
export type { FluentLabelProps } from './Label';
