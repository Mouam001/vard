import { motion } from "motion/react";

interface DPEScaleProps {
  currentClass: string;
  consumption: number;
}

const dpeScaleData = [
  { class: "A", label: "A", range: "≤ 70", color: "bg-[#00A05D]", textColor: "text-white" },
  { class: "B", label: "B", range: "71 à 110", color: "bg-[#4CB848]", textColor: "text-white" },
  { class: "C", label: "C", range: "111 à 180", color: "bg-[#C8D400]", textColor: "text-gray-900" },
  { class: "D", label: "D", range: "181 à 250", color: "bg-[#FDEE00]", textColor: "text-gray-900" },
  { class: "E", label: "E", range: "251 à 330", color: "bg-[#F0A000]", textColor: "text-white" },
  { class: "F", label: "F", range: "331 à 420", color: "bg-[#EB6A23]", textColor: "text-white" },
  { class: "G", label: "G", range: "> 420", color: "bg-[#E2001A]", textColor: "text-white" },
];

export function DPEScale({ currentClass, consumption }: DPEScaleProps) {
  return (
    <div className="space-y-2">
      <h4 className="text-sm font-semibold text-gray-700 mb-3">Échelle DPE</h4>
      <div className="space-y-1">
        {dpeScaleData.map((item, index) => {
          const isActive = item.class === currentClass;
          const baseWidth = 60 + index * 8; // Largeur progressive
          
          return (
            <motion.div
              key={item.class}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className="relative"
            >
              <div
                className={`
                  ${item.color} ${item.textColor}
                  rounded-r-md py-2 px-4 flex items-center justify-between
                  transition-all duration-300
                  ${isActive ? "shadow-lg scale-105 ring-2 ring-gray-900 ring-offset-2" : "opacity-80"}
                `}
                style={{ width: `${baseWidth}%` }}
              >
                <div className="flex items-center gap-3">
                  <span className="font-bold text-lg">{item.label}</span>
                  {isActive && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="bg-white text-gray-900 px-2 py-0.5 rounded-full text-xs font-bold"
                    >
                      {consumption} kWh/m².an
                    </motion.div>
                  )}
                </div>
                <span className="text-xs font-medium opacity-90">{item.range}</span>
              </div>
              {isActive && (
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="absolute right-0 top-1/2 transform -translate-y-1/2 translate-x-full"
                >
                  <div className="ml-2 bg-gray-900 text-white px-2 py-1 rounded text-xs font-bold whitespace-nowrap">
                    Votre classe
                  </div>
                </motion.div>
              )}
            </motion.div>
          );
        })}
      </div>
      <p className="text-xs text-gray-500 mt-3 italic">
        * Consommation d'énergie primaire en kWh/m².an
      </p>
    </div>
  );
}
