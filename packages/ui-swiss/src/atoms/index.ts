/**
 * Swiss/Minimalist Atom Components
 * @module packages/ui-swiss/atoms
 */

// Button
export { Button, buttonVariants } from './Button';
export type { SwissButtonProps } from './Button';

// Input
export { Input, inputVariants, labelVariants } from './Input';
export type { SwissInputProps } from './Input';

// Checkbox
export { Checkbox, checkboxVariants } from './Checkbox';
export type { SwissCheckboxProps } from './Checkbox';

// Radio
export { Radio, RadioGroup, radioVariants, radioDotVariants } from './Radio';
export type { SwissRadioProps, SwissRadioGroupProps } from './Radio';

// Toggle
export { Toggle, toggleVariants, toggleThumbVariants } from './Toggle';
export type { SwissToggleProps } from './Toggle';

// Badge
export { Badge, badgeVariants } from './Badge';
export type { SwissBadgeProps } from './Badge';

// Avatar
export { Avatar, AvatarGroup, avatarVariants } from './Avatar';
export type { SwissAvatarProps, SwissAvatarGroupProps } from './Avatar';

// Typography
export {
  Display,
  Headline,
  Title,
  Body,
  Caption,
  Label,
  Mono,
  displayVariants,
  headlineVariants,
  titleVariants,
  bodyVariants,
  captionVariants,
  labelVariants as typographyLabelVariants,
  monoVariants,
} from './Typography';
export type {
  DisplayProps,
  HeadlineProps,
  TitleProps,
  BodyProps,
  CaptionProps,
  LabelProps,
  MonoProps,
} from './Typography';

// Icon
export { Icon, IconButton, iconVariants, iconButtonVariants } from './Icon';
export type { SwissIconProps, SwissIconButtonProps } from './Icon';

// Spinner
export {
  Spinner,
  LoadingOverlay,
  InlineLoading,
  spinnerVariants,
} from './Spinner';
export type {
  SwissSpinnerProps,
  SwissLoadingOverlayProps,
  SwissInlineLoadingProps,
} from './Spinner';

// Separator
export {
  Separator,
  SeparatorWithLabel,
  separatorVariants,
} from './Separator';
export type {
  SwissSeparatorProps,
  SwissSeparatorWithLabelProps,
} from './Separator';

// Tag
export { Tag, TagGroup, tagVariants } from './Tag';
export type { SwissTagProps, SwissTagGroupProps } from './Tag';
