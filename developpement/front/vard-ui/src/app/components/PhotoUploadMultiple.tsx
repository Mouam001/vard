import { useState, useRef } from "react";
import { Upload, X, Loader2, CheckCircle, AlertCircle, Image as ImageIcon } from "lucide-react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "./ui/dialog";
import { toast } from "sonner";

interface PhotoUploadMultipleProps {
  onPhotoAnalyzed: (data: any) => void;
}

interface PhotoPreview {
  id: string;
  file: File;
  preview: string;
  uploading: boolean;
  uploaded: boolean;
  error?: string;
}

export function PhotoUploadMultiple({ onPhotoAnalyzed }: PhotoUploadMultipleProps) {
  const [photos, setPhotos] = useState<PhotoPreview[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  
  // État pour stocker les vrais résultats de l'API
  const [apiResults, setApiResults] = useState<any[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    if (photos.length + files.length > 10) {
      toast.error("Vous ne pouvez ajouter que 10 photos maximum");
      return;
    }

    const newPhotos: PhotoPreview[] = files.map((file) => ({
      id: `${Date.now()}-${Math.random()}`,
      file,
      preview: URL.createObjectURL(file),
      uploading: false,
      uploaded: false,
    }));

    setPhotos([...photos, ...newPhotos]);
    if (inputRef.current) inputRef.current.value = "";
  };

  const removePhoto = (id: string) => {
    setPhotos(photos.filter((p) => p.id !== id));
  };

  const handleAnalyze = async () => {
    if (photos.length === 0) {
      toast.error("Veuillez ajouter au moins une photo");
      return;
    }

    setIsAnalyzing(true);
    const results = [];

    try {
      // 1. Envoi de chaque photo à l'API
      for (let i = 0; i < photos.length; i++) {
        const photo = photos[i];
        setPhotos((prev) => prev.map((p, idx) => (idx === i ? { ...p, uploading: true } : p)));

        const formData = new FormData();
        formData.append("file", photo.file);

        // Appel de VOTRE API
        const response = await fetch("http://vard.ai.api.adjysedar.fr:16389/model/analyze-photo", {
          method: "POST",
          headers: { "accept": "application/json" },
          body: formData,
        });

        if (response.ok) {
          const data = await response.json();
          if (data.success) {
             results.push(data);
          }
          setPhotos((prev) => prev.map((p, idx) => (idx === i ? { ...p, uploading: false, uploaded: true } : p)));
        } else {
          setPhotos((prev) => prev.map((p, idx) => (idx === i ? { ...p, uploading: false, error: "Erreur" } : p)));
        }
      }

      // 2. Ouvre la modale avec les VRAIES données
      if (results.length > 0) {
        setApiResults(results);
        setShowConfirmDialog(true);
        toast.success("Analyse terminée ! Veuillez vérifier les données.");
      } else {
        toast.error("L'IA n'a détecté aucune donnée valide.");
      }

    } catch (error) {
      console.error("Erreur API:", error);
      toast.error("Erreur de connexion à l'IA");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleConfirm = () => {
    // Renvoie toutes les données (modifiées ou non) au parent
    if (apiResults.length === 1) {
      onPhotoAnalyzed(apiResults[0]);
    } else {
      onPhotoAnalyzed({ success: true, analysis: { category_detected: "multiple", data: apiResults } });
    }
    setShowConfirmDialog(false);
    setPhotos([]);
  };

  // =========================================================================
  // 🧠 LOGIQUE DE GÉNÉRATION DYNAMIQUE DU FORMULAIRE BASÉE SUR LE JSON
  // =========================================================================
  
  // Fonction pour mettre à jour une valeur spécifique dans le JSON profond
  const updateResultData = (resultIndex: number, path: string[], newValue: string | number) => {
    setApiResults(prev => {
      const newResults = JSON.parse(JSON.stringify(prev)); // Copie profonde
      let current = newResults[resultIndex].analysis.data;
      
      // On navigue jusqu'au bon endroit dans l'objet
      for (let i = 0; i < path.length - 1; i++) {
        current = current[path[i]];
      }
      // On met à jour la valeur finale
      current[path[path.length - 1]] = newValue;
      
      return newResults;
    });
  };

  // Composant récursif qui crée les inputs en fonction des clés de votre API
  const renderDynamicInputs = (obj: any, resultIndex: number, path: string[] = []): React.ReactNode => {
    // Si c'est un texte ou un nombre, on affiche un champ Input modifiable
    if (typeof obj === 'string' || typeof obj === 'number') {
      return (
        <Input
          value={obj}
          onChange={(e) => {
            let val: string | number = e.target.value;
            if (typeof obj === 'number') val = Number(val); // Garde le format nombre (ex: quantite: 10)
            updateResultData(resultIndex, path, val);
          }}
          className="mt-1 bg-white"
        />
      );
    }
    
    // Si c'est une liste (ex: "fenetres": [ ... ])
    if (Array.isArray(obj)) {
      return (
        <div className="pl-4 border-l-2 border-indigo-200 space-y-3 mt-2 mb-4">
          {obj.map((item, idx) => (
            <div key={idx} className="bg-gray-50/50 p-3 rounded-md border border-gray-100">
              <span className="text-xs text-indigo-500 font-bold uppercase mb-2 block">Élément {idx + 1}</span>
              {renderDynamicInputs(item, resultIndex, [...path, idx.toString()])}
            </div>
          ))}
        </div>
      );
    }
    
    // Si c'est un objet (ex: "chauffage": { ... })
    if (typeof obj === 'object' && obj !== null) {
      return (
        <div className="space-y-3 mt-2">
          {Object.keys(obj).map(key => (
            <div key={key}>
              <Label className="capitalize text-gray-700 font-medium">
                {key.replace(/_/g, ' ')} {/* Affiche joliment (ex: type_vitrage -> type vitrage) */}
              </Label>
              {renderDynamicInputs(obj[key], resultIndex, [...path, key])}
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-4">
      <Card className="p-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-lg">Photos du logement</h3>
              <p className="text-sm text-gray-600">Ajoutez jusqu'à 10 photos pour une analyse IA</p>
            </div>
          </div>

          {/* Affichage des vignettes */}
          {photos.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {photos.map((photo) => (
                <div key={photo.id} className="relative aspect-square rounded-lg overflow-hidden bg-gray-100 group">
                  <img src={photo.preview} alt="Preview" className="w-full h-full object-cover" />
                  {photo.uploading && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                      <Loader2 className="w-6 h-6 text-white animate-spin" />
                    </div>
                  )}
                  {photo.uploaded && (
                    <div className="absolute top-2 right-2">
                      <CheckCircle className="w-5 h-5 text-green-500 bg-white rounded-full" />
                    </div>
                  )}
                  {!photo.uploading && !photo.uploaded && (
                    <button onClick={() => removePhoto(photo.id)} className="absolute top-2 right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Boutons d'action */}
          <div className="flex gap-3">
            <input ref={inputRef} type="file" accept="image/*" multiple onChange={handleFileChange} className="hidden" />
            <Button type="button" variant="outline" className="flex-1" onClick={() => inputRef.current?.click()}>
              <Upload className="w-4 h-4 mr-2" /> Ajouter des photos
            </Button>

            {photos.length > 0 && (
              <Button type="button" className="flex-1" disabled={isAnalyzing} onClick={handleAnalyze}>
                {isAnalyzing ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Analyse...</> : <><ImageIcon className="w-4 h-4 mr-2" /> Analyser</>}
              </Button>
            )}
          </div>
        </div>
      </Card>

      {/* MODALE INTELLIGENTE */}
      <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Confirmer les informations extraites</DialogTitle>
          </DialogHeader>

          <div className="space-y-6 py-4">
            <p className="text-sm text-gray-600">
              Veuillez vérifier et corriger si nécessaire les données extraites par l'IA :
            </p>

            {/* Affiche dynamiquement les résultats de l'API */}
            {apiResults.map((result, index) => (
              <div key={index} className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <h4 className="font-bold text-indigo-700 mb-4 capitalize flex items-center gap-2">
                  <CheckCircle className="w-4 h-4" />
                  Catégorie détectée : {result.analysis?.category_detected || "Inconnu"}
                </h4>
                
                {/* L'appel à la fonction magique qui génère le formulaire */}
                {renderDynamicInputs(result.analysis?.data, index)}
              </div>
            ))}

          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowConfirmDialog(false)}>Annuler</Button>
            <Button onClick={handleConfirm} className="bg-green-600 hover:bg-green-700 text-white">
              Valider et continuer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
