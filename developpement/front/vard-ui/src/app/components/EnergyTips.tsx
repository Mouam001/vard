import { motion } from "motion/react";
import { Card } from "./ui/card";
import { Lightbulb, Leaf, Sun, Droplet, Wind, Zap } from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface EnergyTip {
  icon: LucideIcon;
  title: string;
  description: string;
  color: string;
  bgColor: string;
}

const energyTips: EnergyTip[] = [
  {
    icon: Sun,
    title: "Profitez de la lumière naturelle",
    description: "Ouvrez les rideaux et volets pendant la journée pour réduire l'utilisation de l'éclairage artificiel.",
    color: "text-yellow-600",
    bgColor: "bg-yellow-50",
  },
  {
    icon: Wind,
    title: "Aérez efficacement",
    description: "Aérez 5-10 minutes par jour en coupant le chauffage pour renouveler l'air sans perdre trop de chaleur.",
    color: "text-blue-600",
    bgColor: "bg-blue-50",
  },
  {
    icon: Zap,
    title: "Débranchez les appareils",
    description: "Les appareils en veille consomment jusqu'à 10% de votre facture électrique annuelle.",
    color: "text-orange-600",
    bgColor: "bg-orange-50",
  },
  {
    icon: Droplet,
    title: "Baissez le chauffage la nuit",
    description: "Réduire de 1°C la température peut économiser 7% sur votre facture de chauffage.",
    color: "text-indigo-600",
    bgColor: "bg-indigo-50",
  },
];

interface EnergyTipsProps {
  energyType?: string;
}

export function EnergyTips({ energyType }: EnergyTipsProps) {
  return (
    <Card className="p-5 space-y-4">
      <div className="flex items-center gap-2">
        <Lightbulb className="w-5 h-5 text-green-600" />
        <h4 className="font-bold text-gray-800">Conseils pour économiser l'énergie</h4>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {energyTips.map((tip, index) => {
          const Icon = tip.icon;
          return (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`${tip.bgColor} rounded-lg p-4 border border-gray-200`}
            >
              <div className="flex items-start gap-3">
                <div className={`${tip.color} mt-0.5`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h5 className="font-semibold text-gray-900 text-sm mb-1">
                    {tip.title}
                  </h5>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    {tip.description}
                  </p>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </Card>
  );
}