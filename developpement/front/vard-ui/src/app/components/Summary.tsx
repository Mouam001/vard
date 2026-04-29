import { motion } from "motion/react";
import { Card } from "./ui/card";
import { CheckCircle2, Info } from "lucide-react";

interface SummaryItem {
  label: string;
  value: string;
}

interface SummaryProps {
  title: string;
  items: SummaryItem[];
}

export function Summary({ title, items }: SummaryProps) {
  return (
    <Card className="p-5 bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-100">
      <div className="flex items-center gap-2 mb-4">
        <Info className="w-5 h-5 text-blue-600" />
        <h4 className="font-bold text-gray-800">{title}</h4>
      </div>
      
      <div className="space-y-2">
        {items.map((item, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
            className="flex items-start justify-between bg-white rounded-lg p-3 border border-blue-100"
          >
            <span className="text-sm text-gray-600 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0" />
              {item.label}
            </span>
            <span className="text-sm font-semibold text-gray-900 ml-2">
              {item.value}
            </span>
          </motion.div>
        ))}
      </div>
    </Card>
  );
}
