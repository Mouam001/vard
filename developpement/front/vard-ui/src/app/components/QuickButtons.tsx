import { motion } from "motion/react";
import { Button } from "./ui/button";

interface QuickButtonsProps {
  options: string[];
  onSelect: (option: string) => void;
}

export function QuickButtons({ options, onSelect }: QuickButtonsProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="flex flex-wrap gap-2 mb-4"
    >
      {options.map((option, index) => (
        <Button
          key={index}
          variant="outline"
          size="sm"
          onClick={() => onSelect(option)}
          className="bg-white hover:bg-blue-50 hover:border-blue-500 hover:text-blue-600"
        >
          {option}
        </Button>
      ))}
    </motion.div>
  );
}
