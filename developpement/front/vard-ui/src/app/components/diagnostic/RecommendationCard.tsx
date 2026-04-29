import { motion } from "motion/react";
import { TrendingDown, Euro, Zap, ChevronRight } from "lucide-react";
import { Card } from "../ui/card";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { cn } from "../ui/utils";

interface RecommendationCardProps {
  titre: string;
  description: string;
  cout_estime: string;
  impact_energetique: string;
  index?: number;
}

const impactConfig = {
  Faible: { color: "bg-yellow-100 text-yellow-700 border-yellow-200", icon: "●" },
  Moyen: { color: "bg-orange-100 text-orange-700 border-orange-200", icon: "●●" },
  Fort: { color: "bg-green-100 text-green-700 border-green-200", icon: "●●●" },
};

export function RecommendationCard({
  titre,
  description,
  cout_estime,
  impact_energetique,
  index = 0,
}: RecommendationCardProps) {
  const impact = impactConfig[impact_energetique as keyof typeof impactConfig] || impactConfig.Moyen;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.3 }}
    >
      <Card className="p-6 hover:shadow-lg transition-all duration-300 border-l-4 border-l-emerald-500 group cursor-pointer">
        <div className="space-y-4">
          {/* Header */}
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <h3 className="font-semibold text-lg text-gray-900 group-hover:text-emerald-600 transition-colors">
                {titre}
              </h3>
              <p className="text-sm text-gray-600 mt-1">{description}</p>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-emerald-600 group-hover:translate-x-1 transition-all" />
          </div>

          {/* Metrics */}
          <div className="flex flex-wrap gap-3">
            {/* Cost */}
            <div className="flex items-center gap-2 px-3 py-2 bg-blue-50 rounded-lg">
              <Euro className="w-4 h-4 text-blue-600" />
              <div>
                <p className="text-xs text-blue-600 font-medium">Coût estimé</p>
                <p className="text-sm font-semibold text-blue-700">{cout_estime}</p>
              </div>
            </div>

            {/* Impact */}
            <div className={cn("flex items-center gap-2 px-3 py-2 rounded-lg border", impact.color)}>
              <TrendingDown className="w-4 h-4" />
              <div>
                <p className="text-xs font-medium">Impact énergétique</p>
                <p className="text-sm font-semibold">{impact_energetique}</p>
              </div>
            </div>
          </div>

          {/* Action button */}
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-center gap-2 text-emerald-600 hover:bg-emerald-50"
          >
            <Zap className="w-4 h-4" />
            Voir les détails
          </Button>
        </div>
      </Card>
    </motion.div>
  );
}
