import { motion } from "motion/react";
import { Check } from "lucide-react";
import { cn } from "../ui/utils";

interface StepIndicatorProps {
  currentStep: number;
  totalSteps: number;
  steps?: { label: string; description?: string }[];
}

export function StepIndicator({ currentStep, totalSteps, steps }: StepIndicatorProps) {
  const progress = (currentStep / totalSteps) * 100;

  return (
    <div className="w-full space-y-4">
      {/* Progress bar */}
      <div className="relative h-2 bg-gray-100 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.5, ease: "easeInOut" }}
          className="absolute h-full bg-gradient-to-r from-emerald-500 to-teal-600 rounded-full"
        />
      </div>

      {/* Step counter */}
      <div className="flex items-center justify-between text-sm">
        <span className="text-gray-600">
          Étape {currentStep} sur {totalSteps}
        </span>
        <span className="font-medium text-emerald-600">{Math.round(progress)}%</span>
      </div>

      {/* Step details (optional) */}
      {steps && steps.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 pt-4">
          {steps.map((step, index) => {
            const stepNumber = index + 1;
            const isCompleted = stepNumber < currentStep;
            const isCurrent = stepNumber === currentStep;

            return (
              <div
                key={index}
                className={cn(
                  "flex items-center gap-3 p-3 rounded-lg transition-all",
                  isCompleted && "bg-emerald-50",
                  isCurrent && "bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200"
                )}
              >
                <div
                  className={cn(
                    "flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all",
                    isCompleted &&
                      "bg-emerald-600 text-white",
                    isCurrent &&
                      "bg-gradient-to-br from-emerald-600 to-teal-600 text-white shadow-md",
                    !isCompleted && !isCurrent && "bg-gray-200 text-gray-500"
                  )}
                >
                  {isCompleted ? <Check className="w-4 h-4" /> : stepNumber}
                </div>
                <div className="min-w-0 flex-1">
                  <p
                    className={cn(
                      "text-xs font-medium truncate",
                      isCurrent && "text-emerald-700",
                      isCompleted && "text-emerald-600",
                      !isCompleted && !isCurrent && "text-gray-500"
                    )}
                  >
                    {step.label}
                  </p>
                  {step.description && (
                    <p className="text-xs text-gray-400 truncate">
                      {step.description}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
