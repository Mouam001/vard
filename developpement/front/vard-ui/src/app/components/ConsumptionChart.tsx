import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";
import { Card } from "./ui/card";
import { BarChart3 } from "lucide-react";

interface ConsumptionChartProps {
  energyChauffage: string;
  hasClim: boolean;
  energieEcs: string;
}

const COLORS = {
  chauffage: "#3B82F6",
  ecs: "#F59E0B",
  climatisation: "#10B981",
  autres: "#6B7280",
};

export function ConsumptionChart({ energyChauffage, hasClim, energieEcs }: ConsumptionChartProps) {
  // Estimation de la répartition typique de consommation
  const baseData = [
    { name: "Chauffage", value: 60, color: COLORS.chauffage },
    { name: "Eau chaude", value: 15, color: COLORS.ecs },
    { name: "Électricité", value: 25, color: COLORS.autres },
  ];

  // Ajuster si climatisation
  const data = hasClim
    ? [
        { name: "Chauffage", value: 50, color: COLORS.chauffage },
        { name: "Eau chaude", value: 12, color: COLORS.ecs },
        { name: "Climatisation", value: 18, color: COLORS.climatisation },
        { name: "Électricité", value: 20, color: COLORS.autres },
      ]
    : baseData;

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white px-3 py-2 rounded-lg shadow-lg border border-gray-200">
          <p className="font-semibold text-gray-900">{payload[0].name}</p>
          <p className="text-sm text-gray-600">{payload[0].value}% de la consommation</p>
        </div>
      );
    }
    return null;
  };

  return (
    <Card className="p-5 space-y-4">
      <div className="flex items-center gap-2">
        <BarChart3 className="w-5 h-5 text-blue-600" />
        <h4 className="font-bold text-gray-800">Répartition de la consommation</h4>
      </div>

      <ResponsiveContainer width="100%" height={250}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
            outerRadius={80}
            fill="#8884d8"
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
        </PieChart>
      </ResponsiveContainer>

      <div className="grid grid-cols-2 gap-2 text-xs">
        {data.map((item) => (
          <div key={item.name} className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
            <span className="text-gray-600">{item.name}</span>
          </div>
        ))}
      </div>

      <p className="text-xs text-gray-500 italic">
        * Répartition moyenne estimée selon le type d'équipements
      </p>
    </Card>
  );
}
