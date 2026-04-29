import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "./ui/dialog";
import { DPEScaleModern } from "./diagnostic/DPEScaleModern";
import { RecommendationCard } from "./diagnostic/RecommendationCard";
import { DiagnosticCard } from "./diagnostic/DiagnosticCard";
import { Button } from "./ui/button";
import { Download, X } from "lucide-react";
import { Card } from "./ui/card";

interface DiagnosticDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  diagnostic: any;
  onExport?: () => void;
}

export function DiagnosticDetailModal({ 
  isOpen, 
  onClose, 
  diagnostic,
  onExport 
}: DiagnosticDetailModalProps) {
  if (!diagnostic) return null;

  const { dpeResult, buildingInfo } = diagnostic;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="text-2xl font-bold">
              Détail du diagnostic DPE
            </DialogTitle>
            <Button 
              variant="ghost" 
              size="icon"
              onClick={onClose}
              className="h-8 w-8"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          <DialogDescription className="sr-only">
            Détails complets du diagnostic de performance énergétique
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          {/* Building Info Header */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-600 p-6 text-white">
            <div className="relative z-10">
              <h3 className="text-xl font-bold mb-4">Informations du bien</h3>
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3">
                  <p className="text-emerald-100 text-sm">Type</p>
                  <p className="text-lg font-bold">{buildingInfo.type}</p>
                </div>
                <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3">
                  <p className="text-emerald-100 text-sm">Surface totale</p>
                  <p className="text-lg font-bold">{dpeResult.synthese_batiment.surface} m²</p>
                </div>
                <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3">
                  <p className="text-emerald-100 text-sm">Année</p>
                  <p className="text-lg font-bold">{buildingInfo.annee}</p>
                </div>
              </div>
            </div>
          </div>

          {/* DPE Scale */}
          <Card className="p-6 border-2 border-emerald-100">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-emerald-600 to-teal-600 flex items-center justify-center text-white font-bold">
                DPE
              </div>
              <div>
                <h3 className="font-bold text-lg">Classe énergétique</h3>
                <p className="text-sm text-gray-600">Performance de votre logement</p>
              </div>
            </div>
            <DPEScaleModern
              classe={dpeResult.resultats_dpe.classe_energetique}
              consommation={dpeResult.resultats_dpe.consommation_estimee}
            />
          </Card>

          {/* Recommendations */}
          {dpeResult.recommandations && dpeResult.recommandations.length > 0 && (
            <Card className="p-6 border-2 border-amber-100">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-white font-bold">
                  💡
                </div>
                <div>
                  <h3 className="font-bold text-lg">Recommandations d'amélioration</h3>
                  <p className="text-sm text-gray-600">Actions pour optimiser votre logement</p>
                </div>
              </div>
              <div className="space-y-3">
                {dpeResult.recommandations.map((reco: any, index: number) => (
                  <RecommendationCard key={index} {...reco} index={index} />
                ))}
              </div>
            </Card>
          )}

          {/* Building Details */}
          <Card className="p-6">
            <h3 className="font-bold text-lg mb-4">Synthèse du bâtiment</h3>
            <div className="grid grid-cols-2 gap-4">
              <DiagnosticCard
                label="Énergie de chauffage"
                value={dpeResult.synthese_batiment.energie_chauffage}
                variant="info"
              />
              <DiagnosticCard
                label="Isolation des murs"
                value={dpeResult.synthese_batiment.isolation_murs_retenue}
                variant="info"
              />
              <DiagnosticCard
                label="Surface habitable"
                value={`${dpeResult.synthese_batiment.surface} m²`}
                variant="success"
              />
              <DiagnosticCard
                label="Année de construction"
                value={dpeResult.synthese_batiment.annee?.toString() || buildingInfo?.annee?.toString() || 'N/A'}
                variant="success"
              />
            </div>
          </Card>

          {/* Actions */}
          <div className="flex gap-3 justify-end border-t pt-4">
            <Button variant="outline" onClick={onClose}>
              Fermer
            </Button>
            {onExport && (
              <Button onClick={onExport} className="gap-2">
                <Download className="w-4 h-4" />
                Exporter en PDF
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}