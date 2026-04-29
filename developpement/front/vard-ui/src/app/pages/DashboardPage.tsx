import { MainLayout } from "../components/layout/MainLayout";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { 
  Home, 
  TrendingUp, 
  TrendingDown, 
  Zap, 
  DollarSign,
  Calendar,
  Award,
  ArrowUpRight
} from "lucide-react";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { motion } from "motion/react";
import { Link } from "react-router";
import { calculateStats, getRecentDiagnostics } from "../lib/mockData";

export function DashboardPage() {
  // Utiliser les données mockées cohérentes
  const stats_data = calculateStats();
  const recentDiagnosticsData = getRecentDiagnostics(3);

  const stats = [
    {
      label: "Diagnostics réalisés",
      value: stats_data.totalDiagnostics.toString(),
      change: `+${stats_data.thisMonth} ce mois`,
      trend: "up",
      icon: Home,
      color: "from-blue-500 to-blue-600",
    },
    {
      label: "Classe moyenne",
      value: stats_data.avgClass,
      change: "Amélioration possible",
      trend: "neutral",
      icon: Award,
      color: "from-yellow-500 to-orange-500",
    },
    {
      label: "Économies potentielles",
      value: "450€/an",
      change: "+12% vs moyenne",
      trend: "up",
      icon: DollarSign,
      color: "from-green-500 to-emerald-600",
    },
    {
      label: "Conso. moyenne",
      value: `${stats_data.avgConsommation} kWh`,
      change: "-15% vs l'an dernier",
      trend: "down",
      icon: Zap,
      color: "from-purple-500 to-purple-600",
    },
  ];

  // Formater les diagnostics récents pour l'affichage
  const recentDiagnostics = recentDiagnosticsData.map((diag) => ({
    id: diag.id,
    type: diag.buildingInfo.type,
    address: `${diag.buildingInfo.address}, ${diag.buildingInfo.departement} ${diag.buildingInfo.city}`,
    date: new Date(diag.createdAt).toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }),
    classe: diag.dpeResult.resultats_dpe.classe_energetique,
    consommation: diag.dpeResult.resultats_dpe.consommation_estimee,
  }));

  const recommendations = [
    {
      title: "Isolation des combles",
      savings: "150€/an",
      impact: "Fort",
      priority: "Haute",
    },
    {
      title: "Remplacement fenêtres",
      savings: "200€/an",
      impact: "Fort",
      priority: "Haute",
    },
    {
      title: "Thermostat connecté",
      savings: "50€/an",
      impact: "Moyen",
      priority: "Moyenne",
    },
  ];

  const getClasseColor = (classe: string) => {
    const colors: Record<string, string> = {
      A: "bg-green-600",
      B: "bg-green-500",
      C: "bg-yellow-500",
      D: "bg-orange-500",
      E: "bg-orange-600",
      F: "bg-red-500",
      G: "bg-red-600",
    };
    return colors[classe] || "bg-gray-500";
  };

  return (
    <MainLayout>
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
              Tableau de bord
            </h1>
            <Badge variant="secondary" className="bg-blue-100 text-blue-700 hover:bg-blue-100">
              Mode Démo
            </Badge>
          </div>
          <p className="text-gray-600 mt-1">
            Vue d'ensemble de vos diagnostics énergétiques
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="relative overflow-hidden hover:shadow-lg transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div
                      className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center shadow-lg`}
                    >
                      <stat.icon className="w-6 h-6 text-white" />
                    </div>
                    {stat.trend === "up" && (
                      <TrendingUp className="w-5 h-5 text-green-600" />
                    )}
                    {stat.trend === "down" && (
                      <TrendingDown className="w-5 h-5 text-green-600" />
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-1">
                    <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
                    <p className="text-sm text-gray-600">{stat.label}</p>
                    <p className="text-xs text-gray-500">{stat.change}</p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent Diagnostics */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Diagnostics récents</CardTitle>
                  <Link to="/history">
                    <Button variant="ghost" size="sm" className="gap-2">
                      Tout voir
                      <ArrowUpRight className="w-4 h-4" />
                    </Button>
                  </Link>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentDiagnostics.map((diagnostic, index) => (
                    <motion.div
                      key={diagnostic.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-4 flex-1">
                        <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center shadow-sm">
                          <Home className="w-6 h-6 text-gray-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-gray-900">{diagnostic.type}</p>
                          <p className="text-sm text-gray-600 truncate">
                            {diagnostic.address}
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            <Calendar className="w-3 h-3 text-gray-400" />
                            <p className="text-xs text-gray-500">{diagnostic.date}</p>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="text-sm font-medium text-gray-900">
                            {diagnostic.consommation} kWh/m²
                          </p>
                        </div>
                        <div
                          className={`w-12 h-12 rounded-xl ${getClasseColor(
                            diagnostic.classe
                          )} text-white font-bold text-xl flex items-center justify-center shadow-md`}
                        >
                          {diagnostic.classe}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Recommendations */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle>Recommandations prioritaires</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {recommendations.map((reco, index) => (
                    <motion.div
                      key={reco.title}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="p-4 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl border border-emerald-100"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="font-medium text-gray-900 text-sm">
                          {reco.title}
                        </h4>
                        <Badge
                          variant={reco.priority === "Haute" ? "default" : "secondary"}
                          className="text-xs"
                        >
                          {reco.priority}
                        </Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <p className="text-xs text-emerald-700 font-medium">
                          Économies: {reco.savings}
                        </p>
                        <p className="text-xs text-gray-600">Impact: {reco.impact}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
                <Link to="/diagnostic">
                  <Button className="w-full mt-4 bg-gradient-to-r from-emerald-600 to-teal-600">
                    Nouveau diagnostic
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Actions rapides</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Link to="/diagnostic">
                <Button
                  variant="outline"
                  className="w-full h-20 flex flex-col gap-2 hover:bg-emerald-50 hover:border-emerald-300"
                >
                  <Zap className="w-6 h-6 text-emerald-600" />
                  <span>Nouveau diagnostic</span>
                </Button>
              </Link>
              <Button
                variant="outline"
                className="w-full h-20 flex flex-col gap-2 hover:bg-blue-50 hover:border-blue-300"
              >
                <DollarSign className="w-6 h-6 text-blue-600" />
                <span>Estimer les économies</span>
              </Button>
              <Button
                variant="outline"
                className="w-full h-20 flex flex-col gap-2 hover:bg-purple-50 hover:border-purple-300"
              >
                <TrendingUp className="w-6 h-6 text-purple-600" />
                <span>Comparer les résultats</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}