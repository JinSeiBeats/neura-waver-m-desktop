"use client";

import { useState, useEffect, useCallback } from "react";
import { Sparkles } from "lucide-react";
import { useAdminNavStore } from "@mw/shared-lib/stores/admin-nav";
import { SpotlightOverlay } from "./SpotlightOverlay";

interface ZenOnboardingProps {
  translations: {
    steps: Array<{ title: string; description: string }>;
    next: string;
    previous: string;
    skip: string;
    done: string;
    stepOf: string;
  };
}

const STEP_SELECTORS = [
  "[data-zen-onboard='flow']",
  "[data-zen-onboard='flow-nav']",
  "[data-zen-onboard='timer']",
  "[data-zen-onboard='shortcuts']",
] as const;

const STEP_POSITIONS: Array<"top" | "bottom" | "left" | "right"> = [
  "bottom", // flow container — tooltip below
  "top",    // flow-nav widget at bottom — tooltip above
  "left",   // timer at bottom-right — tooltip to left
  "top",    // shortcuts (command palette trigger) — tooltip above
];

export function ZenOnboarding({ translations }: ZenOnboardingProps) {
  const zenMode = useAdminNavStore((s) => s.zenMode);
  const onboardingCompleted = useAdminNavStore((s) => s.onboardingCompleted);
  const onboardingStep = useAdminNavStore((s) => s.onboardingStep);
  const setOnboardingStep = useAdminNavStore((s) => s.setOnboardingStep);
  const completeOnboarding = useAdminNavStore((s) => s.completeOnboarding);

  const [ready, setReady] = useState(false);

  // Wait 600ms after mount so the Zen mode transition finishes
  useEffect(() => {
    if (!zenMode || onboardingCompleted) return;

    const timer = setTimeout(() => setReady(true), 600);
    return () => clearTimeout(timer);
  }, [zenMode, onboardingCompleted]);

  const totalSteps = Math.min(translations.steps.length, STEP_SELECTORS.length);

  const handleNext = useCallback(() => {
    if (onboardingStep < totalSteps - 1) {
      setOnboardingStep(onboardingStep + 1);
    } else {
      completeOnboarding();
    }
  }, [onboardingStep, totalSteps, setOnboardingStep, completeOnboarding]);

  const handlePrevious = useCallback(() => {
    if (onboardingStep > 0) {
      setOnboardingStep(onboardingStep - 1);
    }
  }, [onboardingStep, setOnboardingStep]);

  const handleDismiss = useCallback(() => {
    completeOnboarding();
  }, [completeOnboarding]);

  // Don't render if not in zen mode, already completed, or not yet ready
  if (!zenMode || onboardingCompleted || !ready) return null;

  // Ensure step index is valid
  const stepIndex = Math.min(onboardingStep, totalSteps - 1);
  const stepData = translations.steps[stepIndex];
  const isLastStep = stepIndex === totalSteps - 1;

  if (!stepData) return null;

  return (
    <SpotlightOverlay
      targetSelector={STEP_SELECTORS[stepIndex]}
      position={STEP_POSITIONS[stepIndex]}
      step={stepIndex + 1}
      totalSteps={totalSteps}
      translations={{
        next: isLastStep ? translations.done : translations.next,
        previous: translations.previous,
        skip: translations.skip,
        stepOf: translations.stepOf,
      }}
      onNext={handleNext}
      onPrevious={handlePrevious}
      onDismiss={handleDismiss}
    >
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-accent-500" />
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
            {stepData.title}
          </h3>
        </div>
        <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
          {stepData.description}
        </p>

        {/* Step dots */}
        <div className="flex items-center gap-1.5 pt-1">
          {Array.from({ length: totalSteps }).map((_, i) => (
            <div
              key={i}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i === stepIndex
                  ? "w-4 bg-accent-500"
                  : i < stepIndex
                    ? "w-1.5 bg-accent-300 dark:bg-accent-700"
                    : "w-1.5 bg-gray-200 dark:bg-gray-700"
              }`}
            />
          ))}
        </div>
      </div>
    </SpotlightOverlay>
  );
}
