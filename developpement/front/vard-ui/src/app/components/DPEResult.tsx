import { motion } from "motion/react";
import { Card } from "./ui/card";
import { Zap, Leaf, AlertCircle, Home, Calendar, Wrench, ArrowRight } from "lucide-react";
import type { DPEResult as DPEResultType } from "../types/dpe";
import { DPEScale } from "./DPEScale";
import { CostEstimation } from "./CostEstimation";
import { ConsumptionChart } from "./ConsumptionChart";
import { ExportPDF } from "./ExportPDF";
import { EnergyTips } from "./EnergyTips";
import { Separator } from "./ui/separator";

interface DPEResultProps {
  result: DPEResultType;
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

export function DPEResult({ result }: DPEResultProps) {
  const classe = result.resultats_dpe.classe_energetique;
  const color = dpeColors[classe] || "bg-gray-500";

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
      id="dpe-result-export"
    >
      <Card className="p-6 space-y-6">
        {/* Disclaimer */}
        <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded-r-lg">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-semibold text-amber-900 mb-1">Pré-diagnostic à titre indicatif</p>
              <p className="text-sm text-amber-800">
                Cette estimation est un <strong>pré-diagnostic</strong> qui ne remplace pas un diagnostic DPE officiel. 
                Pour obtenir un DPE réglementaire valable légalement, vous devez faire appel à un diagnostiqueur certifié.
              </p>
            </div>
          </div>
        </div>

        {/* Export Button */}
        <div className="flex justify-end">
          <ExportPDF elementId="dpe-result-export" filename={`pre-diagnostic-dpe-${classe}-${new Date().toISOString().split('T')[0]}.pdf`} />
        </div>

        <div className="text-center">
          <h3 className="text-lg font-semibold mb-4">Résultat du Pré-Diagnostic</h3>
          <div className="flex justify-center mb-2">
            <div
              className={`${color} text-white text-6xl font-bold w-24 h-24 rounded-full flex items-center justify-center shadow-lg border-4 border-white`}
            >
              {classe}
            </div>
          </div>
          <p className="text-sm text-gray-500 font-medium">Classe Énergétique</p>
        </div>

        {/* Synthèse du bâtiment */}
        <div className="grid grid-cols-2 gap-3">
          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border border-gray-100">
            <Home className="w-5 h-5 text-gray-600" />
            <div>
              <p className="text-xs text-gray-500 uppercase font-semibold">Surface</p>
              <p className="font-semibold text-gray-900">{result.synthese_batiment.surface} m²</p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border border-gray-100">
            <Calendar className="w-5 h-5 text-gray-600" />
            <div>
              <p className="text-xs text-gray-500 uppercase font-semibold">Année</p>
              <p className="font-semibold text-gray-900">{result.synthese_batiment.annee}</p>
            </div>
          </div>
        </div>

        {/* Résultats énergétiques */}
        <div className="space-y-3">
          <div className="flex items-center gap-4 p-4 bg-blue-50/50 rounded-xl border border-blue-100">
            <div className="bg-blue-100 p-2.5 rounded-full">
              <Zap className="w-5 h-5 text-blue-600" />
            </div>
            <div className="flex-1">
              <p className="text-xs text-blue-600 font-bold uppercase mb-0.5">Consommation</p>
              <p className="font-bold text-gray-900 text-lg">
                {result.resultats_dpe.consommation_estimee} <span className="text-sm font-normal text-gray-500">{result.resultats_dpe.unite}</span>
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 bg-gray-50 rounded-lg border border-gray-100">
              <div className="flex items-center gap-2 mb-1">
                <Leaf className="w-4 h-4 text-green-600" />
                <p className="text-xs font-semibold text-gray-500 uppercase">Chauffage</p>
              </div>
              <p className="font-medium text-gray-900 text-sm truncate">{result.synthese_batiment.energie_chauffage}</p>
            </div>

            <div className="p-3 bg-gray-50 rounded-lg border border-gray-100">
              <div className="flex items-center gap-2 mb-1">
                <Home className="w-4 h-4 text-orange-600" />
                <p className="text-xs font-semibold text-gray-500 uppercase">Isolation</p>
              </div>
              <p className="font-medium text-gray-900 text-sm truncate capitalize">
                {result.synthese_batiment.isolation_murs_retenue.replace('_', ' ')}
              </p>
            </div>
          </div>
        </div>

        <Separator />

        {/* DPE Scale */}
        <div>
          <DPEScale 
            currentClass={classe} 
            consumption={result.resultats_dpe.consommation_estimee} 
          />
        </div>

        <Separator />

        {/* Cost Estimation */}
        <div>
          <CostEstimation
            consumption={result.resultats_dpe.consommation_estimee}
            surface={result.synthese_batiment.surface}
            energyType={result.synthese_batiment.energie_chauffage}
          />
        </div>

        <Separator />

        {/* Consumption Chart */}
        <div>
          <ConsumptionChart
            energyChauffage={result.synthese_batiment.energie_chauffage}
            hasClim={false}
            energieEcs="Électricité"
          />
        </div>

        {/* Recommandations */}
        {result.recommandations && result.recommandations.length > 0 && (
          <>
            <Separator />
            <div className="space-y-4 pt-4">
              <div className="flex items-center gap-2 text-gray-800">
                <Wrench className="w-5 h-5 text-indigo-600" />
                <h4 className="font-bold">Recommandations de travaux</h4>
              </div>
              
              <div className="space-y-3">
                {result.recommandations.map((rec, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow"
                  >
                    <h5 className="font-semibold text-indigo-700 mb-1">{rec.titre}</h5>
                    <p className="text-sm text-gray-600 mb-3">{rec.description}</p>
                    
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                      <div className="inline-flex items-center gap-1.5 bg-green-50 text-green-700 px-2.5 py-1 rounded-full font-medium">
                        <Zap className="w-3 h-3" />
                        {rec.impact_energetique}
                      </div>
                      <div className="text-gray-500 font-medium">
                        Coût estimé : {rec.cout_estime}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* Vérification de cohérence */}
        {result.resultats_dpe.coherence_check && result.resultats_dpe.coherence_check !== "OK" && (
          <div className="mt-4 p-3 bg-amber-50 border border-amber-100 rounded-lg flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-xs font-bold text-amber-800 uppercase mb-0.5">Note</p>
              <p className="text-sm text-amber-700">{result.resultats_dpe.coherence_check}</p>
            </div>
          </div>
        )}

        {/* Energy Tips */}
        <Separator />
        <div>
          <EnergyTips
            energyType={result.synthese_batiment.energie_chauffage}
          />
        </div>
      </Card>
    </motion.div>
  );
}