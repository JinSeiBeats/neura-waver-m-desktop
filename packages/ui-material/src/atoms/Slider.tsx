/**
 * Material Design 3 Slider Component
 *
 * Range input with M3 styling.
 * Supports continuous and discrete modes with value labels.
 *
 * @module packages/ui-material/atoms/Slider
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const sliderVariants = cva(
  [
    'relative w-full',
    'flex items-center',
    'touch-none select-none',
  ],
  {
    variants: {
      size: {
        sm: 'h-8',
        md: 'h-10',
        lg: 'h-12',
      },
      disabled: {
        true: 'opacity-38 pointer-events-none',
        false: '',
      },
    },
    defaultVariants: {
      size: 'md',
      disabled: false,
    },
  }
);

const trackVariants = cva(
  [
    'absolute w-full',
    'rounded-full',
    'bg-primary-container',
  ],
  {
    variants: {
      size: {
        sm: 'h-1',
        md: 'h-1',
        lg: 'h-1.5',
      },
    },
    defaultVariants: {
      size: 'md',
    },
  }
);

const activeTrackVariants = cva(
  [
    'absolute left-0',
    'rounded-full',
    'bg-primary',
    'transition-all duration-100',
  ],
  {
    variants: {
      size: {
        sm: 'h-1',
        md: 'h-1',
        lg: 'h-1.5',
      },
    },
    defaultVariants: {
      size: 'md',
    },
  }
);

const thumbVariants = cva(
  [
    'absolute',
    'rounded-full',
    'bg-primary',
    'shadow-md',
    'cursor-grab active:cursor-grabbing',
    'transition-transform duration-100',
    'hover:scale-110',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2',
    // State layer
    'before:absolute before:inset-[-10px] before:rounded-full',
    'before:transition-colors before:duration-200',
    'hover:before:bg-primary/8',
    'active:before:bg-primary/12',
  ],
  {
    variants: {
      size: {
        sm: 'h-4 w-4 -ml-2',
        md: 'h-5 w-5 -ml-2.5',
        lg: 'h-6 w-6 -ml-3',
      },
    },
    defaultVariants: {
      size: 'md',
    },
  }
);

const valueLabelVariants = cva(
  [
    'absolute bottom-full mb-2',
    'px-2 py-1',
    'rounded',
    'bg-inverse-surface text-inverse-on-surface',
    'text-xs font-medium',
    'whitespace-nowrap',
    'transform -translate-x-1/2 left-1/2',
    'transition-opacity duration-200',
  ],
  {
    variants: {
      visible: {
        true: 'opacity-100',
        false: 'opacity-0',
      },
    },
    defaultVariants: {
      visible: false,
    },
  }
);

export interface SliderProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'size' | 'value' | 'onChange'>,
    Omit<VariantProps<typeof sliderVariants>, 'disabled'> {
  /** Current value */
  value?: number;
  /** Default value (uncontrolled) */
  defaultValue?: number;
  /** Minimum value */
  min?: number;
  /** Maximum value */
  max?: number;
  /** Step increment */
  step?: number;
  /** Show discrete marks */
  marks?: boolean | { value: number; label?: string }[];
  /** Show value label on hover/drag */
  showValueLabel?: boolean;
  /** Always show value label */
  valueLabelDisplay?: 'auto' | 'on' | 'off';
  /** Format value label */
  valueLabelFormat?: (value: number) => string;
  /** Change handler */
  onValueChange?: (value: number) => void;
  /** Label text */
  label?: string;
}

/**
 * Material Design 3 Slider Component
 *
 * @example
 * ```tsx
 * // Basic slider
 * <Slider value={50} onValueChange={setValue} />
 *
 * // With range
 * <Slider min={0} max={100} step={10} value={30} />
 *
 * // With marks
 * <Slider marks min={0} max={100} step={25} />
 *
 * // With custom marks
 * <Slider
 *   marks={[
 *     { value: 0, label: '0%' },
 *     { value: 50, label: '50%' },
 *     { value: 100, label: '100%' },
 *   ]}
 * />
 *
 * // With value label
 * <Slider showValueLabel valueLabelDisplay="auto" />
 *
 * // Custom label format
 * <Slider
 *   showValueLabel
 *   valueLabelFormat={(v) => `${v}GB`}
 * />
 * ```
 */
export const Slider = React.forwardRef<HTMLInputElement, SliderProps>(
  (
    {
      className,
      size,
      value,
      defaultValue = 0,
      min = 0,
      max = 100,
      step = 1,
      marks,
      showValueLabel = false,
      valueLabelDisplay = 'auto',
      valueLabelFormat,
      onValueChange,
      label,
      disabled,
      ...props
    },
    ref
  ) => {
    const [internalValue, setInternalValue] = React.useState(value ?? defaultValue);
    const [isDragging, setIsDragging] = React.useState(false);
    const [isHovering, setIsHovering] = React.useState(false);
    const trackRef = React.useRef<HTMLDivElement>(null);

    // Sync with controlled value
    React.useEffect(() => {
      if (value !== undefined) {
        setInternalValue(value);
      }
    }, [value]);

    const currentValue = value ?? internalValue;
    const percentage = ((currentValue - min) / (max - min)) * 100;

    const showLabel =
      showValueLabel &&
      (valueLabelDisplay === 'on' || (valueLabelDisplay === 'auto' && (isDragging || isHovering)));

    const formattedValue = valueLabelFormat
      ? valueLabelFormat(currentValue)
      : currentValue.toString();

    const handleChange = (newValue: number) => {
      const clampedValue = Math.min(max, Math.max(min, newValue));
      const steppedValue = Math.round(clampedValue / step) * step;

      if (value === undefined) {
        setInternalValue(steppedValue);
      }
      onValueChange?.(steppedValue);
    };

    const handleTrackClick = (e: React.MouseEvent) => {
      if (disabled || !trackRef.current) return;

      const rect = trackRef.current.getBoundingClientRect();
      const clickPercentage = (e.clientX - rect.left) / rect.width;
      const newValue = min + clickPercentage * (max - min);
      handleChange(newValue);
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      handleChange(Number(e.target.value));
    };

    // Calculate mark positions
    const markPositions = React.useMemo(() => {
      if (!marks) return [];

      if (Array.isArray(marks)) {
        return marks.map((mark) => ({
          ...mark,
          percentage: ((mark.value - min) / (max - min)) * 100,
        }));
      }

      // Generate marks based on step
      const positions = [];
      for (let v = min; v <= max; v += step) {
        positions.push({
          value: v,
          percentage: ((v - min) / (max - min)) * 100,
        });
      }
      return positions;
    }, [marks, min, max, step]);

    return (
      <div className={cn('w-full', disabled && 'opacity-38')}>
        {label && (
          <label className="block text-sm font-medium text-on-surface mb-2">
            {label}
          </label>
        )}

        <div
          ref={trackRef}
          className={cn(sliderVariants({ size, disabled }), className)}
          onClick={handleTrackClick}
          onMouseEnter={() => setIsHovering(true)}
          onMouseLeave={() => setIsHovering(false)}
        >
          {/* Track background */}
          <div className={cn(trackVariants({ size }))} />

          {/* Active track */}
          <div
            className={cn(activeTrackVariants({ size }))}
            style={{ width: `${percentage}%` }}
          />

          {/* Marks */}
          {markPositions.map((mark, index) => (
            <div
              key={index}
              className="absolute flex flex-col items-center"
              style={{ left: `${mark.percentage}%` }}
            >
              <div
                className={cn(
                  'w-1 h-1 rounded-full -mt-0.5',
                  mark.percentage <= percentage
                    ? 'bg-on-primary'
                    : 'bg-primary-container'
                )}
              />
              {mark.label && (
                <span className="absolute top-3 text-xs text-on-surface-variant whitespace-nowrap transform -translate-x-1/2">
                  {mark.label}
                </span>
              )}
            </div>
          ))}

          {/* Thumb */}
          <div
            className={cn(thumbVariants({ size }))}
            style={{ left: `${percentage}%` }}
            onMouseDown={() => setIsDragging(true)}
            onMouseUp={() => setIsDragging(false)}
          >
            {/* Value label */}
            {showValueLabel && (
              <div className={cn(valueLabelVariants({ visible: showLabel }))}>
                {formattedValue}
              </div>
            )}
          </div>

          {/* Hidden input for form submission and accessibility */}
          <input
            ref={ref}
            type="range"
            min={min}
            max={max}
            step={step}
            value={currentValue}
            onChange={handleInputChange}
            disabled={disabled}
            className="sr-only"
            {...props}
          />
        </div>
      </div>
    );
  }
);

Slider.displayName = 'M3Slider';

export {
  sliderVariants,
  trackVariants,
  activeTrackVariants,
  thumbVariants,
  valueLabelVariants,
};
export default Slider;
