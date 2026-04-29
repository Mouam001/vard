import { useState, useRef } from "react";
import { Upload, Image as ImageIcon, Loader2 } from "lucide-react";
import { Button } from "./ui/button";

interface PhotoUploadProps {
  onPhotoAnalyzed: (data: any) => void;
}

export function PhotoUpload({ onPhotoAnalyzed }: PhotoUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Prévisualisation
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreview(reader.result as string);
    };
    reader.readAsDataURL(file);

    // Upload et analyse
    setUploading(true);
    
    try {
      const formData = new FormData();
      formData.append("photo", file);

      console.log("Upload de la photo vers l'API...");
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Mock data
      const mockData = {
        type_batiment: "Maison",
        surface_estimee: 120,
        annee_construction: 1990,
        nombre_pieces: 5,
      };
      
      console.log("Données simulées extraites de la photo:", mockData);
      onPhotoAnalyzed(mockData);
      setUploading(false);

    } catch (error) {
      console.error("Erreur lors de l'analyse de la photo:", error);
      setUploading(false);
      // Mock data en cas d'erreur réseau
      const mockData = {
        type_batiment: "Maison",
        surface_estimee: 120,
        annee_construction: 1990,
        nombre_pieces: 5,
      };
      onPhotoAnalyzed(mockData);
    }
  };

  const handleButtonClick = () => {
    inputRef.current?.click();
  };

  return (
    <div className="space-y-3">
      {preview && (
        <div className="relative w-full h-32 rounded-lg overflow-hidden bg-gray-100">
          <img src={preview} alt="Preview" className="w-full h-full object-cover" />
        </div>
      )}
      
      <div>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          disabled={uploading}
          className="hidden"
        />
        <Button
          type="button"
          variant="outline"
          className="w-full cursor-pointer"
          disabled={uploading}
          onClick={handleButtonClick}
        >
          {uploading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Analyse en cours...
            </>
          ) : preview ? (
            <>
              <ImageIcon className="w-4 h-4 mr-2" />
              Changer la photo
            </>
          ) : (
            <>
              <Upload className="w-4 h-4 mr-2" />
              Télécharger une photo
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
