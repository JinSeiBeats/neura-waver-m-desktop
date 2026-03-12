/**
 * Material Design 3 Atom Components
 * @module packages/ui-material/atoms
 */

// Button
export { Button, buttonVariants } from './Button';
export type { M3ButtonProps } from './Button';

// FAB
export { FAB, fabVariants } from './FAB';
export type { FABProps } from './FAB';

// Chip
export { Chip, chipVariants } from './Chip';
export type { ChipProps } from './Chip';

// TextField
export { TextField, textFieldVariants, inputVariants, labelVariants } from './TextField';
export type { TextFieldProps } from './TextField';

// Checkbox
export { Checkbox, checkboxVariants, checkboxContainerVariants } from './Checkbox';
export type { CheckboxProps } from './Checkbox';

// Radio
export {
  Radio,
  RadioGroup,
  RadioGroupItem,
  radioVariants,
  radioInnerVariants,
  radioContainerVariants,
} from './Radio';
export type { RadioProps, RadioGroupProps, RadioGroupItemProps } from './Radio';

// Switch
export { Switch, switchTrackVariants, switchHandleVariants, switchContainerVariants } from './Switch';
export type { SwitchProps } from './Switch';

// Badge
export { Badge, badgeVariants, badgeContainerVariants, badgePositionVariants } from './Badge';
export type { BadgeProps } from './Badge';

// Avatar
export { Avatar, AvatarGroup, avatarVariants, avatarGroupVariants } from './Avatar';
export type { AvatarProps, AvatarGroupProps } from './Avatar';

// IconButton
export { IconButton, iconButtonVariants } from './IconButton';
export type { IconButtonProps } from './IconButton';

// CircularProgress
export { CircularProgress, circularProgressVariants } from './CircularProgress';
export type { CircularProgressProps } from './CircularProgress';

// LinearProgress
export {
  LinearProgress,
  linearProgressVariants,
  trackVariants as linearProgressTrackVariants,
  indicatorVariants as linearProgressIndicatorVariants,
} from './LinearProgress';
export type { LinearProgressProps } from './LinearProgress';

// Divider
export { Divider, dividerVariants } from './Divider';
export type { DividerProps } from './Divider';

// Slider
export {
  Slider,
  sliderVariants,
  trackVariants as sliderTrackVariants,
  activeTrackVariants,
  thumbVariants,
  valueLabelVariants,
} from './Slider';
export type { SliderProps } from './Slider';
