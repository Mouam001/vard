import { motion } from "motion/react";
import { Progress } from "./ui/progress";

interface ProgressBarProps {
  currentStep: number;
  totalSteps: number;
  label?: string;
}

export function ProgressBar({ currentStep, totalSteps, label }: ProgressBarProps) {
  const progress = (currentStep / totalSteps) * 100;

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white border-b shadow-sm py-3 px-4"
    >
      <div className="container mx-auto max-w-3xl">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-600">
            {label || "Progression"}
          </span>
          <span className="text-sm font-semibold text-blue-600">
            {currentStep} / {totalSteps}
          </span>
        </div>
        <Progress value={progress} className="h-2" />
      </div>
    </motion.div>
  );
}
