import { motion } from "motion/react";
import { Card } from "./ui/card";
import { Euro, TrendingDown, TrendingUp, Lightbulb } from "lucide-react";

interface CostEstimationProps {
  consumption: number; // kWh/m².an
  surface: number; // m²
  energyType: string;
}

const ENERGY_PRICES = {
  "Électricité": 0.2276, // €/kWh
  "Gaz": 0.1121, // €/kWh
  "Fioul": 0.1150, // €/kWh
  "Bois": 0.0450, // €/kWh
  "Pompe à chaleur": 0.0850, // €/kWh (efficacité prise en compte)
};

export function CostEstimation({ consumption, surface, energyType }: CostEstimationProps) {
  const pricePerKwh = ENERGY_PRICES[energyType as keyof typeof ENERGY_PRICES] || ENERGY_PRICES["Électricité"];
  
  const annualConsumptionKwh = consumption * surface;
  const annualCost = annualConsumptionKwh * pricePerKwh;
  const monthlyCost = annualCost / 12;
  
  // Estimation des économies potentielles (passage à classe C ou mieux)
  const targetConsumption = 150; // Classe C
  const potentialSavings = consumption > targetConsumption 
    ? ((consumption - targetConsumption) * surface * pricePerKwh)
    : 0;
  
  // Moyenne nationale (environ 240 kWh/m².an)
  const nationalAverage = 240;
  const comparisonPercent = ((consumption - nationalAverage) / nationalAverage) * 100;
  
  return (
    <Card className="p-5 space-y-4 bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-100">
      <div className="flex items-center gap-2">
        <Euro className="w-5 h-5 text-blue-600" />
        <h4 className="font-bold text-gray-800">Estimation des coûts énergétiques</h4>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-lg p-4 shadow-sm border border-blue-100"
        >
          <p className="text-xs text-gray-500 font-semibold uppercase mb-1">Coût mensuel</p>
          <p className="text-2xl font-bold text-blue-600">
            {monthlyCost.toFixed(0)} €
          </p>
          <p className="text-xs text-gray-500 mt-1">par mois</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-lg p-4 shadow-sm border border-blue-100"
        >
          <p className="text-xs text-gray-500 font-semibold uppercase mb-1">Coût annuel</p>
          <p className="text-2xl font-bold text-indigo-600">
            {annualCost.toFixed(0)} €
          </p>
          <p className="text-xs text-gray-500 mt-1">par an</p>
        </motion.div>
      </div>

      {/* Comparaison avec la moyenne */}
      <div className="bg-white rounded-lg p-3 border border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {comparisonPercent > 0 ? (
              <TrendingUp className="w-4 h-4 text-red-500" />
            ) : (
              <TrendingDown className="w-4 h-4 text-green-500" />
            )}
            <span className="text-sm font-medium text-gray-700">
              vs. Moyenne nationale
            </span>
          </div>
          <span
            className={`text-sm font-bold ${
              comparisonPercent > 0 ? "text-red-600" : "text-green-600"
            }`}
          >
            {comparisonPercent > 0 ? "+" : ""}{comparisonPercent.toFixed(0)}%
          </span>
        </div>
        <p className="text-xs text-gray-500 mt-1">
          Moyenne nationale : {nationalAverage} kWh/m².an
        </p>
      </div>

      {/* Économies potentielles */}
      {potentialSavings > 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg p-4 border border-green-200"
        >
          <div className="flex items-start gap-3">
            <div className="bg-green-100 p-2 rounded-full">
              <Lightbulb className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="font-semibold text-green-900 text-sm mb-1">
                Économies potentielles
              </p>
              <p className="text-2xl font-bold text-green-600">
                {potentialSavings.toFixed(0)} €/an
              </p>
              <p className="text-xs text-green-700 mt-1">
                En atteignant la classe C (≤ 180 kWh/m².an)
              </p>
            </div>
          </div>
        </motion.div>
      )}

      <p className="text-xs text-gray-500 italic">
        * Estimation basée sur les tarifs moyens de {new Date().getFullYear()}. Les coûts réels peuvent varier.
      </p>
    </Card>
  );
}
