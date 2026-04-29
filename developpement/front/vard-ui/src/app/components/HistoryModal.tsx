import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";
import { Button } from "./ui/button";
import { History, Trash2, Calendar, Home, Zap, X } from "lucide-react";
import { Card } from "./ui/card";
import type { DPEResult } from "../types/dpe";
import { toast } from "sonner";

interface SavedDPE {
  id: string;
  date: Date;
  result: DPEResult;
  buildingInfo: {
    type: string;
    annee: number;
    departement: string;
  };
}

interface HistoryModalProps {
  onLoadDPE?: (dpe: SavedDPE) => void;
}

const dpeColors: Record<string, string> = {
  A: "bg-green-600",
  B: "bg-green-500",
  C: "bg-yellow-400",
  D: "bg-yellow-500",
  E: "bg-orange-500",
  F: "bg-red-500",
  G: "bg-red-700",
};

export function HistoryModal({ onLoadDPE }: HistoryModalProps) {
  const [history, setHistory] = useState<SavedDPE[]>([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (open) {
      loadHistory();
    }
  }, [open]);

  const loadHistory = async () => {
    try {
      // Load from localStorage (mode démo local uniquement)
      console.log("📦 Loading diagnostic history from localStorage...");
      const saved = localStorage.getItem("dpe_history");
      if (saved) {
        const parsed = JSON.parse(saved);
        const validItems = parsed.filter((item: any) => {
          return item.result && item.result.resultats_dpe && item.result.resultats_dpe.classe_energetique;
        });
        
        const withDates = validItems.map((item: any) => ({
          ...item,
          date: new Date(item.date),
        }));
        console.log(`✅ Loaded ${withDates.length} diagnostics from localStorage`);
        setHistory(withDates);
      }
    } catch (error) {
      console.error("❌ Error loading history:", error);
      toast.error("Erreur lors du chargement de l'historique");
    }
  };

  const deleteDPE = async (id: string) => {
    try {
      // Delete from localStorage only
      const updated = history.filter((item) => item.id !== id);
      setHistory(updated);
      localStorage.setItem("dpe_history", JSON.stringify(updated));
      toast.success("Diagnostic supprimé");
    } catch (error) {
      console.error("Error deleting DPE:", error);
      toast.error("Erreur lors de la suppression");
    }
  };

  const clearAll = async () => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer tout l'historique ?")) {
      return;
    }
    
    try {
      // Clear localStorage only
      setHistory([]);
      localStorage.removeItem("dpe_history");
      toast.success("Historique supprimé");
    } catch (error) {
      console.error("Error clearing history:", error);
      toast.error("Erreur lors de la suppression");
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="flex items-center gap-2">
          <History className="w-4 h-4" />
          Historique
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <History className="w-5 h-5" />
            Historique des diagnostics
          </DialogTitle>
          <DialogDescription>
            Consultez vos précédents diagnostics DPE
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          {history.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <History className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>Aucun diagnostic sauvegardé</p>
            </div>
          ) : (
            <>
              <div className="flex justify-between items-center mb-4">
                <p className="text-sm text-gray-600">
                  {history.length} diagnostic{history.length > 1 ? "s" : ""} sauvegardé{history.length > 1 ? "s" : ""}
                </p>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearAll}
                  className="text-red-600 hover:text-red-700"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Tout supprimer
                </Button>
              </div>

              {history.map((dpe) => (
                <Card key={dpe.id} className="p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-3">
                        <div
                          className={`${
                            dpeColors[dpe.result.resultats_dpe.classe_energetique]
                          } text-white text-2xl font-bold w-12 h-12 rounded-lg flex items-center justify-center`}
                        >
                          {dpe.result.resultats_dpe.classe_energetique}
                        </div>
                        <div>
                          <div className="flex items-center gap-2 text-sm text-gray-600 mb-1">
                            <Calendar className="w-4 h-4" />
                            <span>{dpe.date.toLocaleDateString("fr-FR")}</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <Home className="w-4 h-4" />
                            <span>
                              {dpe.buildingInfo.type} • {dpe.buildingInfo.annee} • Dép. {dpe.buildingInfo.departement}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 text-sm">
                        <Zap className="w-4 h-4 text-blue-600" />
                        <span className="font-medium">
                          {dpe.result.resultats_dpe.consommation_estimee} {dpe.result.resultats_dpe.unite}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2">
                      {onLoadDPE && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            onLoadDPE(dpe);
                            setOpen(false);
                          }}
                        >
                          Voir
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => deleteDPE(dpe.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

// Helper function to save DPE to history
export async function saveDPEToHistory(
  result: DPEResult,
  buildingInfo: { type: string; annee: number; departement: string }
) {
  try {
    // Mode démo : sauvegarde locale uniquement
    console.log("💾 Saving diagnostic to localStorage (mode démo)...");
    const saved = localStorage.getItem("dpe_history");
    const history: SavedDPE[] = saved ? JSON.parse(saved) : [];

    const newDPE: SavedDPE = {
      id: Date.now().toString(),
      date: new Date(),
      result,
      buildingInfo,
    };

    history.unshift(newDPE); // Add to beginning
    
    // Keep only last 20
    const trimmed = history.slice(0, 20);
    
    localStorage.setItem("dpe_history", JSON.stringify(trimmed));
    console.log("✅ DPE saved to localStorage successfully");
    
    toast.success("💾 Diagnostic sauvegardé localement");
  } catch (error) {
    console.error("❌ Error saving DPE to history:", error);
    toast.error("Erreur lors de la sauvegarde du diagnostic");
  }
}