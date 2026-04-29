import { useState, useRef } from "react";
import { Upload, Image as ImageIcon, Loader2, CheckCircle2 } from "lucide-react";
import { Button } from "./ui/button";

interface SinglePhotoUploadProps {
  onPhotoAnalyzed: (data: any) => void;
  photoType: string; // "fenêtre", "mur", "chauffage", etc.
  disabled?: boolean;
}

export function SinglePhotoUpload({ onPhotoAnalyzed, photoType, disabled }: SinglePhotoUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [analyzed, setAnalyzed] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // 1. Prévisualisation de l'image
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreview(reader.result as string);
    };
    reader.readAsDataURL(file);

    // 2. Début de l'upload et de l'analyse
    setUploading(true);
    
    try {
      // Création du formulaire (équivalent du -F 'file=@...' en cURL)
      const formData = new FormData();
      formData.append("file", file); // Le nom "file" doit correspondre à votre API

      console.log(`Envoi de la photo ${photoType} à l'API...`);
      
      // 3. APPEL RÉEL À VOTRE API
      const response = await fetch("http://vard.ai.api.adjysedar.fr:16389/model/analyze-photo", {
        method: "POST",
        headers: {
          "accept": "application/json",
          // Ne mettez pas le Content-Type ici, le navigateur le gère automatiquement avec FormData
        },
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Erreur API: ${response.status}`);
      }

      // 4. Récupération du JSON réel
      const data = await response.json();
      console.log(`Données reçues de l'API pour ${photoType}:`, data);
      
      setAnalyzed(true);
      setUploading(false);
      
      // 5. On envoie les VRAIES données au composant parent (DPEPage)
      onPhotoAnalyzed(data);

    } catch (error) {
      console.error("Erreur lors de l'analyse de la photo:", error);
      setUploading(false);
      
      // En cas de panne de l'API, on renvoie une structure d'erreur pour ne pas bloquer l'utilisateur
      setAnalyzed(true);
      onPhotoAnalyzed({
        success: false,
        analysis: {
          category_detected: "erreur",
          data: { message: "L'analyse a échoué. Veuillez vérifier manuellement." }
        }
      });
    }
  };

  const handleButtonClick = () => {
    inputRef.current?.click();
  };

  return (
    <div className="space-y-3">
      {preview && (
        <div className="relative w-full h-48 rounded-lg overflow-hidden bg-gray-100 border-2 border-indigo-200">
          <img src={preview} alt={`Photo ${photoType}`} className="w-full h-full object-cover" />
          {analyzed && (
            <div className="absolute top-2 right-2 bg-green-500 text-white rounded-full p-2 shadow-lg">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          )}
        </div>
      )}
      
      <div>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleFileChange}
          disabled={uploading || disabled || analyzed}
          className="hidden"
        />
        <Button
          type="button"
          variant={analyzed ? "outline" : "default"}
          className="w-full"
          disabled={uploading || disabled || analyzed}
          onClick={handleButtonClick}
        >
          {uploading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Analyse par l'IA en cours...
            </>
          ) : analyzed ? (
            <>
              <CheckCircle2 className="w-4 h-4 mr-2 text-green-600" />
              Photo analysée ✓
            </>
          ) : preview ? (
            <>
              <ImageIcon className="w-4 h-4 mr-2" />
              Changer la photo
            </>
          ) : (
            <>
              <Upload className="w-4 h-4 mr-2" />
              📸 Prendre/Choisir une photo
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
