"use client";

interface GuidedFlowProgressProps {
  currentStep: number;
  totalSteps: number;
  labels?: string[];
}

export function GuidedFlowProgress({
  currentStep,
  totalSteps,
  labels,
}: GuidedFlowProgressProps) {
  const percent = ((currentStep + 1) / totalSteps) * 100;

  return (
    <div className="w-full mb-8">
      {/* Progress bar */}
      <div className="h-1 w-full bg-gray-200 dark:bg-primary-700 rounded-full overflow-hidden">
        <div
          className="h-full bg-accent-500 rounded-full transition-all duration-500 ease-out"
          style={{ width: `${percent}%` }}
        />
      </div>

      {/* Step indicators */}
      {labels && labels.length > 0 && (
        <div className="flex items-center justify-between mt-3 px-1">
          {labels.map((label, i) => (
            <div key={label} className="flex items-center gap-2">
              <div
                className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
                  i < currentStep
                    ? "bg-accent-500"
                    : i === currentStep
                      ? "bg-accent-500 scale-125"
                      : "bg-gray-300 dark:bg-primary-600"
                }`}
              />
              <span
                className={`text-xs transition-colors duration-300 ${
                  i <= currentStep
                    ? "text-accent-600 dark:text-accent-400 font-medium"
                    : "text-gray-500 dark:text-gray-400"
                }`}
              >
                {label}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
