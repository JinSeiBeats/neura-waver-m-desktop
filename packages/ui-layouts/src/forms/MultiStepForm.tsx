/**
 * Multi-Step Form Layout
 *
 * Wizard-style multi-step form with progress indicator and navigation.
 *
 * @module packages/ui-layouts/forms/MultiStepForm
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '../utils/cn';
import type { MultiStepFormProps, FormStep } from '../types';

const multiStepFormVariants = cva('w-full', {
  variants: {
    variant: {
      default: '',
      card: 'rounded-xl border bg-card p-6 lg:p-8 shadow-sm',
      minimal: '',
    },
    stepIndicator: {
      default: '',
      numbered: '',
      dots: '',
      progress: '',
    },
  },
  defaultVariants: {
    variant: 'default',
    stepIndicator: 'numbered',
  },
});

export interface ExtendedMultiStepFormProps
  extends MultiStepFormProps,
    VariantProps<typeof multiStepFormVariants> {
  /** Previous button text */
  prevLabel?: string;
  /** Next button text */
  nextLabel?: string;
  /** Submit button text */
  submitLabel?: string;
  /** On submit callback */
  onSubmit?: () => void;
  /** Custom step indicator */
  customStepIndicator?: React.ReactNode;
  /** Hide step indicator */
  hideStepIndicator?: boolean;
  /** Hide navigation buttons */
  hideNavigation?: boolean;
}

/**
 * Step Indicator Component
 */
const StepIndicator: React.FC<{
  steps: FormStep[];
  currentStep: number;
  variant: 'numbered' | 'dots' | 'progress';
  allowJump?: boolean;
  onStepClick?: (step: number) => void;
}> = ({ steps, currentStep, variant, allowJump, onStepClick }) => {
  if (variant === 'dots') {
    return (
      <div className="flex items-center justify-center gap-2 mb-8">
        {steps.map((_, index) => (
          <button
            key={index}
            onClick={() => allowJump && onStepClick?.(index)}
            className={cn(
              'h-2.5 rounded-full transition-all',
              index === currentStep
                ? 'w-8 bg-primary'
                : index < currentStep
                  ? 'w-2.5 bg-primary/50'
                  : 'w-2.5 bg-muted',
              allowJump && 'cursor-pointer hover:opacity-80'
            )}
            aria-label={`Step ${index + 1}`}
            disabled={!allowJump}
          />
        ))}
      </div>
    );
  }

  if (variant === 'progress') {
    const progress = ((currentStep + 1) / steps.length) * 100;
    return (
      <div className="mb-8">
        <div className="flex justify-between text-sm mb-2">
          <span>
            Step {currentStep + 1} of {steps.length}
          </span>
          <span>{steps[currentStep]?.title}</span>
        </div>
        <div className="h-2 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full bg-primary transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    );
  }

  // Numbered (default)
  return (
    <div className="flex items-center justify-center mb-8">
      {steps.map((step, index) => (
        <React.Fragment key={index}>
          {/* Step Circle */}
          <button
            onClick={() => allowJump && onStepClick?.(index)}
            className={cn(
              'flex items-center justify-center w-10 h-10 rounded-full font-medium text-sm transition-all',
              index === currentStep
                ? 'bg-primary text-primary-foreground'
                : index < currentStep
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground',
              allowJump && index <= currentStep && 'cursor-pointer hover:opacity-80'
            )}
            disabled={!allowJump || index > currentStep}
          >
            {index < currentStep ? (
              <Check className="h-5 w-5" />
            ) : (
              index + 1
            )}
          </button>

          {/* Connector Line */}
          {index < steps.length - 1 && (
            <div
              className={cn(
                'w-12 lg:w-24 h-0.5 mx-2',
                index < currentStep ? 'bg-primary' : 'bg-muted'
              )}
            />
          )}
        </React.Fragment>
      ))}
    </div>
  );
};

/**
 * Multi-Step Form Layout Component
 *
 * @example
 * ```tsx
 * <MultiStepForm
 *   steps={[
 *     { title: 'Personal Info', content: <PersonalInfoForm /> },
 *     { title: 'Address', content: <AddressForm /> },
 *     { title: 'Review', content: <ReviewForm /> },
 *   ]}
 *   currentStep={currentStep}
 *   onStepChange={setCurrentStep}
 *   onSubmit={handleSubmit}
 *   variant="card"
 * />
 * ```
 */
export const MultiStepForm = React.forwardRef<HTMLDivElement, ExtendedMultiStepFormProps>(
  (
    {
      children,
      className,
      header,
      footer,
      title,
      description,
      actions,
      maxWidth = 'lg',
      steps,
      currentStep,
      onStepChange,
      showStepNav = true,
      allowJump = false,
      variant,
      stepIndicator = 'numbered',
      prevLabel = 'Previous',
      nextLabel = 'Next',
      submitLabel = 'Submit',
      onSubmit,
      customStepIndicator,
      hideStepIndicator = false,
      hideNavigation = false,
      ...props
    },
    ref
  ) => {
    const isFirstStep = currentStep === 0;
    const isLastStep = currentStep === steps.length - 1;
    const currentStepData = steps[currentStep];

    const maxWidthClasses = {
      sm: 'max-w-md',
      md: 'max-w-xl',
      lg: 'max-w-2xl',
      xl: 'max-w-4xl',
      full: 'max-w-full',
    };

    const handlePrev = () => {
      if (currentStep > 0) {
        onStepChange?.(currentStep - 1);
      }
    };

    const handleNext = async () => {
      if (currentStepData?.validate) {
        const isValid = await currentStepData.validate();
        if (!isValid) return;
      }

      if (isLastStep) {
        onSubmit?.();
      } else {
        onStepChange?.(currentStep + 1);
      }
    };

    return (
      <div
        ref={ref}
        className={cn(
          multiStepFormVariants({ variant }),
          maxWidthClasses[maxWidth],
          'mx-auto',
          className
        )}
        {...props}
      >
        {/* Form Header */}
        {(title || description) && (
          <div className="mb-6 text-center">
            {title && (
              <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
            )}
            {description && (
              <p className="text-muted-foreground mt-2">{description}</p>
            )}
          </div>
        )}

        {/* Custom Header */}
        {header}

        {/* Step Indicator */}
        {!hideStepIndicator && showStepNav && (
          customStepIndicator || (
            <StepIndicator
              steps={steps}
              currentStep={currentStep}
              variant={stepIndicator === 'default' || !stepIndicator ? 'numbered' : stepIndicator}
              allowJump={allowJump}
              onStepClick={onStepChange}
            />
          )
        )}

        {/* Step Header */}
        {currentStepData && (
          <div className="mb-6">
            <h3 className="text-lg font-semibold">{currentStepData.title}</h3>
            {currentStepData.description && (
              <p className="text-sm text-muted-foreground mt-1">
                {currentStepData.description}
              </p>
            )}
            {currentStepData.optional && (
              <span className="text-xs text-muted-foreground">(Optional)</span>
            )}
          </div>
        )}

        {/* Step Content */}
        <div className="min-h-[200px]">{currentStepData?.content}</div>

        {/* Navigation */}
        {!hideNavigation && (
          <div className="flex items-center justify-between mt-8 pt-6 border-t">
            <button
              onClick={handlePrev}
              disabled={isFirstStep}
              className={cn(
                'inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md transition-colors',
                isFirstStep
                  ? 'text-muted-foreground cursor-not-allowed'
                  : 'hover:bg-muted'
              )}
            >
              <ChevronLeft className="h-4 w-4" />
              {prevLabel}
            </button>

            <button
              onClick={handleNext}
              className={cn(
                'inline-flex items-center gap-2 px-6 py-2 text-sm font-medium rounded-md transition-colors',
                'bg-primary text-primary-foreground hover:bg-primary/90'
              )}
            >
              {isLastStep ? submitLabel : nextLabel}
              {!isLastStep && <ChevronRight className="h-4 w-4" />}
            </button>
          </div>
        )}

        {/* Custom Actions */}
        {actions && <div className="mt-4">{actions}</div>}

        {/* Footer */}
        {footer}

        {/* Children */}
        {children}
      </div>
    );
  }
);

MultiStepForm.displayName = 'MultiStepForm';

export default MultiStepForm;
