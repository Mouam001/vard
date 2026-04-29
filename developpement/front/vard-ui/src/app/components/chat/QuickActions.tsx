import { motion } from "motion/react";
import { Button } from "../ui/button";
import { cn } from "../ui/utils";

interface QuickActionsProps {
  options: string[];
  onSelect: (option: string) => void;
  disabled?: boolean;
}

export function QuickActions({ options, onSelect, disabled = false }: QuickActionsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option, index) => (
        <motion.div
          key={`${option}-${index}`}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: index * 0.05, duration: 0.2 }}
        >
          <Button
            onClick={() => onSelect(option)}
            disabled={disabled}
            variant="outline"
            className={cn(
              "rounded-full border-2 border-emerald-200 bg-white hover:bg-emerald-50",
              "hover:border-emerald-400 transition-all duration-200",
              "text-gray-700 hover:text-emerald-700 font-medium",
              "shadow-sm hover:shadow-md"
            )}
          >
            {option}
          </Button>
        </motion.div>
      ))}
    </div>
  );
}