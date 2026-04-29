import { motion } from "motion/react";
import { cn } from "../ui/utils";

interface DPEScaleModernProps {
  classe: string;
  consommation: number;
  showDetails?: boolean;
}

const dpeClasses = [
  { label: "A", color: "from-green-600 to-green-700", range: "≤ 50", textColor: "text-green-700" },
  { label: "B", color: "from-green-500 to-green-600", range: "51-90", textColor: "text-green-600" },
  { label: "C", color: "from-yellow-400 to-yellow-500", range: "91-150", textColor: "text-yellow-600" },
  { label: "D", color: "from-yellow-500 to-orange-400", range: "151-230", textColor: "text-orange-600" },
  { label: "E", color: "from-orange-500 to-orange-600", range: "231-330", textColor: "text-orange-700" },
  { label: "F", color: "from-red-500 to-red-600", range: "331-450", textColor: "text-red-600" },
  { label: "G", color: "from-red-600 to-red-700", range: "> 450", textColor: "text-red-700" },
];

export function DPEScaleModern({ classe, consommation, showDetails = true }: DPEScaleModernProps) {
  return (
      <div className="space-y-6 max-w-full overflow-hidden">
        {/* Main scale */}
        <div className="space-y-2 w-full max-w-full">
          {dpeClasses.map((dpeClass, index) => {
            const isActive = dpeClass.label === classe;
            // Limiter la largeur pour qu’elle ne dépasse pas 100%
            const baseWidth = Math.min(60 + index * 8, 100);

            return (
                <motion.div
                    key={dpeClass.label}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1, duration: 0.3 }}
                    className="relative max-w-full"
                >
                  <div
                      className={cn(
                          "relative h-14 rounded-r-full flex items-center justify-between px-6 transition-all duration-300 max-w-full",
                          `bg-gradient-to-r ${dpeClass.color}`,
                          isActive
                              ? "shadow-lg scale-105 z-10"
                              : "opacity-60 hover:opacity-80"
                      )}
                      style={{ width: `${baseWidth}%` }}
                  >
                    {/* Label */}
                    <div className="flex items-center gap-3 truncate">
                      <span className="text-2xl font-bold text-white truncate">{dpeClass.label}</span>
                      {showDetails && (
                          <span className="text-sm text-white/90 hidden sm:block truncate">
                      {dpeClass.range} kWh/m²/an
                    </span>
                      )}
                    </div>

                    {/* Active indicator */}
                    {isActive && (
                        <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="absolute right-0 w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center"
                        >
                          <div className={cn("text-xl font-bold truncate", dpeClass.textColor)}>
                            {classe}
                          </div>
                        </motion.div>
                    )}
                  </div>
                </motion.div>
            );
          })}
        </div>

        {/* Consumption details */}
        {showDetails && (
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
                className="bg-gradient-to-br from-gray-50 to-white border border-gray-200 rounded-2xl p-6 max-w-full overflow-hidden"
            >
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between w-full gap-4">
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-600 mb-1 truncate">Consommation estimée</p>
                  <p className="text-3xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent truncate">
                    {consommation} kWh/m²/an
                  </p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-sm text-gray-600 mb-1 truncate">Classe énergétique</p>
                  <div
                      className={cn(
                          "inline-flex items-center justify-center w-16 h-16 rounded-2xl font-bold text-3xl text-white shadow-lg",
                          `bg-gradient-to-br ${dpeClasses.find((c) => c.label === classe)?.color}`
                      )}
                  >
                    {classe}
                  </div>
                </div>
              </div>
            </motion.div>
        )}
      </div>
  );
}