/**
 * Material Design 3 Switch Component
 *
 * Toggle switch for binary on/off states.
 * Features M3 handle animation and state layers.
 *
 * @module packages/ui-material/atoms/Switch
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { Check, X } from 'lucide-react';
import { cn } from '../utils/cn';

const switchTrackVariants = cva(
  [
    'relative inline-flex',
    'h-8 w-[52px]',
    'rounded-full',
    'border-2',
    'transition-all duration-200',
    'cursor-pointer',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2',
  ],
  {
    variants: {
      checked: {
        true: [
          'bg-primary border-primary',
        ],
        false: [
          'bg-surface-container-highest border-outline',
        ],
      },
      disabled: {
        true: [
          'opacity-38',
          'cursor-not-allowed',
        ],
        false: '',
      },
    },
    compoundVariants: [
      {
        checked: true,
        disabled: true,
        className: 'bg-on-surface/12 border-transparent',
      },
    ],
    defaultVariants: {
      checked: false,
      disabled: false,
    },
  }
);

const switchHandleVariants = cva(
  [
    'absolute top-1/2 -translate-y-1/2',
    'rounded-full',
    'flex items-center justify-center',
    'transition-all duration-200',
    'shadow-sm',
  ],
  {
    variants: {
      checked: {
        true: [
          'h-6 w-6',
          'left-[calc(100%-28px)]',
          'bg-on-primary',
          'text-primary',
        ],
        false: [
          'h-4 w-4',
          'left-1',
          'bg-outline',
          'text-surface-container-highest',
        ],
      },
      disabled: {
        true: '',
        false: '',
      },
      withIcon: {
        true: '',
        false: '',
      },
    },
    compoundVariants: [
      {
        checked: true,
        disabled: true,
        className: 'bg-surface',
      },
      {
        checked: false,
        disabled: true,
        className: 'bg-on-surface/38',
      },
      {
        checked: true,
        withIcon: false,
        className: 'h-6 w-6',
      },
      {
        checked: false,
        withIcon: true,
        className: 'h-6 w-6 left-0.5',
      },
    ],
    defaultVariants: {
      checked: false,
      disabled: false,
      withIcon: false,
    },
  }
);

const switchContainerVariants = cva(
  [
    'inline-flex items-center gap-3',
    'cursor-pointer',
    'select-none',
  ],
  {
    variants: {
      disabled: {
        true: 'cursor-not-allowed',
        false: '',
      },
      labelPosition: {
        start: 'flex-row-reverse',
        end: 'flex-row',
      },
    },
    defaultVariants: {
      disabled: false,
      labelPosition: 'end',
    },
  }
);

export interface SwitchProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'checked'>,
    Omit<VariantProps<typeof switchTrackVariants>, 'checked' | 'disabled'> {
  /** Controlled checked state */
  checked?: boolean;
  /** Label text */
  label?: string;
  /** Label position relative to switch */
  labelPosition?: 'start' | 'end';
  /** Supporting text below label */
  supportingText?: string;
  /** Show icon in handle */
  showIcon?: boolean;
  /** Custom checked icon */
  checkedIcon?: React.ReactNode;
  /** Custom unchecked icon */
  uncheckedIcon?: React.ReactNode;
}

/**
 * Material Design 3 Switch Component
 *
 * @example
 * ```tsx
 * // Basic switch
 * <Switch label="Dark mode" />
 *
 * // Controlled switch
 * <Switch
 *   checked={isEnabled}
 *   onChange={e => setEnabled(e.target.checked)}
 *   label="Notifications"
 * />
 *
 * // With icons
 * <Switch showIcon label="Airplane mode" />
 *
 * // With supporting text
 * <Switch
 *   label="Auto-save"
 *   supportingText="Save changes automatically"
 * />
 *
 * // Custom icons
 * <Switch
 *   showIcon
 *   checkedIcon={<WifiIcon />}
 *   uncheckedIcon={<WifiOffIcon />}
 * />
 * ```
 */
export const Switch = React.forwardRef<HTMLInputElement, SwitchProps>(
  (
    {
      className,
      checked,
      label,
      labelPosition = 'end',
      supportingText,
      showIcon = false,
      checkedIcon,
      uncheckedIcon,
      disabled,
      onChange,
      ...props
    },
    ref
  ) => {
    const [isChecked, setIsChecked] = React.useState(checked ?? false);

    // Sync with controlled prop
    React.useEffect(() => {
      if (checked !== undefined) {
        setIsChecked(checked);
      }
    }, [checked]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (checked === undefined) {
        setIsChecked(e.target.checked);
      }
      onChange?.(e);
    };

    const defaultCheckedIcon = <Check className="h-4 w-4" strokeWidth={3} />;
    const defaultUncheckedIcon = <X className="h-4 w-4" strokeWidth={3} />;

    const switchElement = (
      <span
        className={cn(
          switchTrackVariants({
            checked: isChecked,
            disabled,
          })
        )}
        role="switch"
        aria-checked={isChecked}
      >
        <span
          className={cn(
            switchHandleVariants({
              checked: isChecked,
              disabled,
              withIcon: showIcon,
            })
          )}
        >
          {showIcon && (
            isChecked
              ? (checkedIcon || defaultCheckedIcon)
              : (uncheckedIcon || defaultUncheckedIcon)
          )}
        </span>
      </span>
    );

    const content = label ? (
      <label
        className={cn(
          switchContainerVariants({ disabled, labelPosition }),
          className
        )}
      >
        <input
          ref={ref}
          type="checkbox"
          role="switch"
          checked={isChecked}
          disabled={disabled}
          onChange={handleChange}
          className="sr-only"
          {...props}
        />
        {switchElement}
        <div className="flex flex-col">
          <span className={cn(
            'text-sm text-on-surface',
            disabled && 'text-on-surface/38'
          )}>
            {label}
          </span>
          {supportingText && (
            <span className={cn(
              'text-xs text-on-surface-variant',
              disabled && 'text-on-surface/38'
            )}>
              {supportingText}
            </span>
          )}
        </div>
      </label>
    ) : (
      <label className={cn('inline-flex', className)}>
        <input
          ref={ref}
          type="checkbox"
          role="switch"
          checked={isChecked}
          disabled={disabled}
          onChange={handleChange}
          className="sr-only"
          {...props}
        />
        {switchElement}
      </label>
    );

    return content;
  }
);

Switch.displayName = 'M3Switch';

export { switchTrackVariants, switchHandleVariants, switchContainerVariants };
export default Switch;
