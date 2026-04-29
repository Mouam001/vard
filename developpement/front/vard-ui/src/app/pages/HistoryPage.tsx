import { useState, useEffect } from "react";
import { MainLayout } from "../components/layout/MainLayout";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Badge } from "../components/ui/badge";
import { 
  Search, 
  Filter, 
  Download, 
  Home,
  Calendar,
  MapPin,
  Eye,
  Trash2
} from "lucide-react";
import { motion } from "motion/react";
import { DiagnosticDetailModal } from "../components/DiagnosticDetailModal";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "../components/ui/alert-dialog";
import { toast } from "sonner";
import { useAuth } from "../contexts/AuthContext";
import { mockDiagnostics } from "../lib/mockData";

export function HistoryPage() {
  const { user, isAuthenticated } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [diagnostics, setDiagnostics] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDiagnostic, setSelectedDiagnostic] = useState<any>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [diagnosticToDelete, setDiagnosticToDelete] = useState<string | null>(null);

  useEffect(() => {
    loadMockDiagnostics();
  }, [user]);

  const loadMockDiagnostics = () => {
    // Simuler un petit délai de chargement pour l'effet
    setLoading(true);
    setTimeout(() => {
      if (isAuthenticated) {
        setDiagnostics(mockDiagnostics);
        console.log(`✅ Loaded ${mockDiagnostics.length} mock diagnostics`);
      } else {
        setDiagnostics([]);
      }
      setLoading(false);
    }, 500);
  };

  const handleView = (diagnostic: any) => {
    setSelectedDiagnostic(diagnostic);
    setShowDetailModal(true);
  };

  const handleExport = (diagnostic: any) => {
    // TODO: Implement PDF export
    toast.success("Export PDF en cours de développement");
  };

  const handleDelete = async (diagnosticId: string) => {
    try {
      // Suppression locale pour la démo
      setDiagnostics(prev => prev.filter(d => d.id !== diagnosticId));
      toast.success("Diagnostic supprimé avec succès");
      setDiagnosticToDelete(null);
    } catch (error) {
      console.error("Error deleting diagnostic:", error);
      toast.error("Erreur lors de la suppression");
    }
  };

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

  const filteredDiagnostics = diagnostics.filter((diag) =>
    Object.values(diag).some((value) =>
      value.toString().toLowerCase().includes(searchQuery.toLowerCase())
    )
  );

  // Helper to format diagnostic data for display
  const formatDiagnostic = (diagnostic: any) => {
    const { dpeResult, buildingInfo, createdAt } = diagnostic;
    return {
      id: diagnostic.id,
      type: buildingInfo?.type || "N/A",
      address: buildingInfo?.address || "Adresse inconnue",
      city: buildingInfo?.city || "",
      departement: buildingInfo?.departement || "",
      date: new Date(createdAt).toLocaleDateString("fr-FR", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
      classe: dpeResult?.resultats_dpe?.classe_energetique || "N/A",
      consommation: dpeResult?.resultats_dpe?.consommation_estimee || 0,
      surface: dpeResult?.synthese_batiment?.surface || 0,
    };
  };

  return (
    <MainLayout>
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                Historique des diagnostics
              </h1>
              <Badge variant="secondary" className="bg-blue-100 text-blue-700 hover:bg-blue-100">
                Mode Démo
              </Badge>
            </div>
            <p className="text-gray-600 mt-1">
              Consultez et gérez tous vos diagnostics DPE
            </p>
          </div>
        </div>

        {/* Search and Filters */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  type="search"
                  placeholder="Rechercher par adresse, ville, département..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Button variant="outline" className="gap-2">
                <Filter className="w-4 h-4" />
                Filtres
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Results count */}
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-600">
            {filteredDiagnostics.length} diagnostic{filteredDiagnostics.length > 1 ? "s" : ""} trouvé{filteredDiagnostics.length > 1 ? "s" : ""}
          </p>
          <Button variant="outline" size="sm" className="gap-2">
            <Download className="w-4 h-4" />
            Exporter tout
          </Button>
        </div>

        {/* Diagnostics grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredDiagnostics.map((diagnostic, index) => {
            const formattedDiag = formatDiagnostic(diagnostic);
            return (
              <motion.div
                key={diagnostic.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="hover:shadow-lg transition-all duration-300 group">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3">
                        <div className="w-12 h-12 bg-gradient-to-br from-emerald-100 to-teal-100 rounded-xl flex items-center justify-center">
                          <Home className="w-6 h-6 text-emerald-700" />
                        </div>
                        <div>
                          <CardTitle className="text-lg group-hover:text-emerald-600 transition-colors">
                            {formattedDiag.type}
                          </CardTitle>
                          <p className="text-sm text-gray-600 mt-1">
                            {formattedDiag.address}
                          </p>
                          {formattedDiag.city && (
                            <p className="text-sm text-gray-500">
                              {formattedDiag.city}{formattedDiag.departement && `, ${formattedDiag.departement}`}
                            </p>
                          )}
                        </div>
                      </div>
                      <div
                        className={`w-14 h-14 rounded-xl ${getClasseColor(
                          formattedDiag.classe
                        )} text-white font-bold text-2xl flex items-center justify-center shadow-md`}
                      >
                        {formattedDiag.classe}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Metrics */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <p className="text-xs text-gray-600 mb-1">Consommation</p>
                        <p className="text-lg font-semibold text-gray-900">
                          {formattedDiag.consommation} kWh/m²
                        </p>
                      </div>
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <p className="text-xs text-gray-600 mb-1">Surface</p>
                        <p className="text-lg font-semibold text-gray-900">
                          {formattedDiag.surface} m²
                        </p>
                      </div>
                    </div>

                    {/* Meta info */}
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        {formattedDiag.date}
                      </div>
                      {formattedDiag.departement && (
                        <div className="flex items-center gap-1">
                          <MapPin className="w-4 h-4" />
                          {formattedDiag.departement}
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2 pt-2 border-t">
                      <Button variant="outline" size="sm" className="flex-1 gap-2" onClick={() => handleView(diagnostic)}>
                        <Eye className="w-4 h-4" />
                        Voir
                      </Button>
                      <Button variant="outline" size="sm" className="flex-1 gap-2" onClick={() => handleExport(diagnostic)}>
                        <Download className="w-4 h-4" />
                        Export
                      </Button>
                      <Button variant="outline" size="sm" className="gap-2 text-red-600 hover:text-red-700 hover:bg-red-50" onClick={() => setDiagnosticToDelete(diagnostic.id)}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>

        {/* Empty state */}
        {filteredDiagnostics.length === 0 && !loading && (
          <Card className="p-12">
            <div className="text-center space-y-4">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto">
                <Search className="w-10 h-10 text-gray-400" />
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-2">
                  {!isAuthenticated ? "Non connecté" : searchQuery ? "Aucun résultat" : "Aucun diagnostic"}
                </h3>
                <p className="text-gray-600">
                  {!isAuthenticated 
                    ? "Veuillez vous connecter pour voir votre historique de diagnostics"
                    : searchQuery 
                    ? "Aucun diagnostic ne correspond à votre recherche"
                    : "Vous n'avez pas encore réalisé de diagnostic DPE"}
                </p>
              </div>
              {searchQuery && (
                <Button
                  variant="outline"
                  onClick={() => setSearchQuery("")}
                >
                  Réinitialiser la recherche
                </Button>
              )}
            </div>
          </Card>
        )}

        {/* Loading state */}
        {loading && (
          <Card className="p-12">
            <div className="text-center space-y-4">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto animate-pulse">
                <Search className="w-10 h-10 text-gray-400" />
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-2">Chargement...</h3>
                <p className="text-gray-600">
                  Récupération de vos diagnostics
                </p>
              </div>
            </div>
          </Card>
        )}
      </div>

      {/* Detail Modal */}
      {showDetailModal && (
        <DiagnosticDetailModal
          isOpen={showDetailModal}
          diagnostic={selectedDiagnostic}
          onClose={() => setShowDetailModal(false)}
          onExport={() => handleExport(selectedDiagnostic)}
        />
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!diagnosticToDelete} onOpenChange={(open) => !open && setDiagnosticToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer le diagnostic</AlertDialogTitle>
            <AlertDialogDescription>
              Êtes-vous sûr de vouloir supprimer ce diagnostic ? Cette action est irréversible.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDiagnosticToDelete(null)}>
              Annuler
            </AlertDialogCancel>
            <AlertDialogAction onClick={() => diagnosticToDelete && handleDelete(diagnosticToDelete)}>
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </MainLayout>
  );
}