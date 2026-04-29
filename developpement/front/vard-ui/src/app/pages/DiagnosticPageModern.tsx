import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles, RotateCcw, Download } from "lucide-react";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { ChatBubble } from "../components/chat/ChatBubble";
import { ChatInput } from "../components/chat/ChatInput";
import { ChatContainer } from "../components/chat/ChatContainer";
import { QuickActions } from "../components/chat/QuickActions";
import { StepIndicator } from "../components/diagnostic/StepIndicator";
import { DPEScaleModern } from "../components/diagnostic/DPEScaleModern";
import { RecommendationCard } from "../components/diagnostic/RecommendationCard";
import { DiagnosticCard } from "../components/diagnostic/DiagnosticCard";
import { PhotoUpload } from "../components/PhotoUpload";
import { PhotoUploadMultiple } from "../components/PhotoUploadMultiple";
import { MainLayout } from "../components/layout/MainLayout";
import type { DPERequest, DPEResult as DPEResultType, Piece, TypeMur, TypeEnergie } from "../types/dpe";
import { toast } from "sonner";
import { useAuth } from "../contexts/AuthContext";
import { saveDPEToHistory } from "../components/HistoryModal";

type ConversationStep =
  | "welcome"
  | "type_batiment"
  | "annee"
  | "departement"
  | "altitude"
  | "photo_option"
  | "ventilation"
  | "energie_ecs"
  | "panneaux_solaires"
  | "climatisation"
  | "pieces_intro"
  | "piece_nom"
  | "piece_surface"
  | "piece_murs"
  | "piece_fenetres"
  | "piece_chauffage"
  | "add_piece"
  | "complete";

interface Message {
  id: string;
  role: "user" | "bot";
  content: string | React.ReactNode;
  timestamp: Date;
}

interface DraftPiece {
  nom?: string;
  surface?: number;
  type_murs?: string;
  type_fenetres?: string;
  type_chauffage?: string;
}

const conversationSteps = [
  { label: "Informations générales", description: "Type et localisation" },
  { label: "Équipements", description: "Ventilation et énergie" },
  { label: "Pièces", description: "Description détaillée" },
  { label: "Photos", description: "Analyse visuelle" },
  { label: "Résultats", description: "Diagnostic DPE" },
];

export function DiagnosticPageModern() {
  const { user, isAuthenticated } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [step, setStep] = useState<ConversationStep>("welcome");
  const [dpeData, setDpeData] = useState<Partial<DPERequest>>({
    infos_generales: {
      annee: 0,
      departement: "",
      type_batiment: "Maison",
      altitude: "inf 400m",
    },
    equipements: {
      type_ventilation: "",
      energie_ecs: "",
      panneaux_solaires: false,
      climatisation: false,
    },
    pieces: [],
  });
  const [currentPiece, setCurrentPiece] = useState<DraftPiece>({});
  const [dpeResult, setDpeResult] = useState<DPEResultType | null>(null);
  const [showQuickButtons, setShowQuickButtons] = useState(false);
  const [quickButtonOptions, setQuickButtonOptions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const messageCounter = useRef(0); // Counter for unique message IDs

  // Auto-scroll to bottom of chat when new messages arrive
  useEffect(() => {
    if (messagesEndRef.current && step !== "complete") {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, step]);

  // Auto-scroll to results when diagnostic is complete
  useEffect(() => {
    if (dpeResult && resultsRef.current) {
      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 800);
    }
  }, [dpeResult]);

  useEffect(() => {
    addBotMessage(
      <div className="space-y-3">
        <p className="text-lg">👋 Bonjour <span className="font-semibold text-emerald-600">{user?.name}</span> !</p>
        <p>Je suis votre assistant intelligent pour estimer le DPE de votre logement.</p>
        <p className="text-sm text-gray-600">Je vais vous poser quelques questions simples pour vous aider.</p>
      </div>
    );
    setTimeout(() => askTypeBatiment(), 1500);
  }, []);

  const addBotMessage = (content: string | React.ReactNode) => {
    messageCounter.current += 1;
    const messageId = `bot-${Date.now()}-${messageCounter.current}-${Math.random().toString(36).substring(2, 9)}`;
    setMessages((prev) => [
      ...prev,
      {
        id: messageId,
        role: "bot",
        content,
        timestamp: new Date(),
      },
    ]);
  };

  const addUserMessage = (content: string) => {
    messageCounter.current += 1;
    const messageId = `user-${Date.now()}-${messageCounter.current}-${Math.random().toString(36).substring(2, 9)}`;
    setMessages((prev) => [
      ...prev,
      {
        id: messageId,
        role: "user",
        content,
        timestamp: new Date(),
      },
    ]);
  };

  const askTypeBatiment = () => {
    setStep("type_batiment");
    addBotMessage("Pour commencer, quel est le type de votre bien immobilier ?");
    setQuickButtonOptions(["Maison", "Appartement"]);
    setShowQuickButtons(true);
  };

  const askAnnee = () => {
    setStep("annee");
    addBotMessage("Parfait ! En quelle année votre logement a-t-il été construit ?");
    setShowQuickButtons(false);
  };

  const askDepartement = () => {
    setStep("departement");
    addBotMessage("Dans quel département se trouve votre logement ? (ex: 75 pour Paris)");
    setShowQuickButtons(false);
  };

  const askAltitude = () => {
    setStep("altitude");
    addBotMessage("À quelle altitude se situe votre bien ?");
    setQuickButtonOptions(["inf 400m", "400-800m", "sup 800m"]);
    setShowQuickButtons(true);
  };

  const askPhotoOption = () => {
    setStep("photo_option");
    addBotMessage(
      <div className="space-y-2">
        <p>📸 Souhaitez-vous ajouter des photos pour une analyse plus précise ?</p>
        <p className="text-sm text-gray-600">Les photos permettent d'identifier automatiquement certains éléments.</p>
      </div>
    );
    setQuickButtonOptions(["Oui, ajouter des photos", "Non, continuer sans photos"]);
    setShowQuickButtons(true);
  };

  const handlePhotoUpload = () => {
    addBotMessage(
      <div className="space-y-3">
        <p>Excellent ! Utilisez le module ci-dessous pour télécharger vos photos.</p>
        <PhotoUploadMultiple
          onPhotoAnalyzed={(data) => {
            toast.success("Photos analysées avec succès !");
            addBotMessage(
              <div className="space-y-2">
                <p>✅ Analyse terminée !</p>
                <p className="text-sm text-gray-600">Les informations extraites seront utilisées pour le diagnostic.</p>
              </div>
            );
            setTimeout(() => askVentilation(), 1000);
          }}
        />
      </div>
    );
  };

  const askVentilation = () => {
    setStep("ventilation");
    addBotMessage("Quel type de ventilation avez-vous ?");
    setQuickButtonOptions(["Naturelle", "VMC simple flux", "VMC double flux", "Pas de ventilation"]);
    setShowQuickButtons(true);
  };

  const askEnergieECS = () => {
    setStep("energie_ecs");
    addBotMessage("Quelle énergie utilisez-vous pour l'eau chaude sanitaire ?");
    setQuickButtonOptions(["Électricité", "Gaz", "Fioul", "Bois", "Pompe à chaleur", "Solaire"]);
    setShowQuickButtons(true);
  };

  const askPanneauxSolaires = () => {
    setStep("panneaux_solaires");
    addBotMessage("Disposez-vous de panneaux solaires ?");
    setQuickButtonOptions(["Oui", "Non"]);
    setShowQuickButtons(true);
  };

  const askClimatisation = () => {
    setStep("climatisation");
    addBotMessage("Avez-vous un système de climatisation ?");
    setQuickButtonOptions(["Oui", "Non"]);
    setShowQuickButtons(true);
  };

  const askPiecesIntro = () => {
    setStep("pieces_intro");
    addBotMessage(
      <div className="space-y-2">
        <p>Super ! 🏠 Passons maintenant aux pièces de votre logement.</p>
        <p className="text-sm text-gray-600">Nous allons décrire chaque pièce une par une.</p>
      </div>
    );
    setTimeout(() => askPieceNom(), 1500);
  };

  const askPieceNom = () => {
    setStep("piece_nom");
    addBotMessage("Quel est le type de cette pièce ?");
    setQuickButtonOptions(["Salon", "Cuisine", "Chambre", "Salle de bain", "Bureau", "Autre"]);
    setShowQuickButtons(true);
  };

  const askPieceSurface = () => {
    setStep("piece_surface");
    addBotMessage("Quelle est la surface de cette pièce en m² ?");
    setShowQuickButtons(false);
  };

  const askPieceMurs = () => {
    setStep("piece_murs");
    addBotMessage("Quel est le type d'isolation des murs ?");
    setQuickButtonOptions(["Murs isolés", "Murs non isolés", "Isolation extérieure", "Isolation intérieure"]);
    setShowQuickButtons(true);
  };

  const askPieceFenetres = () => {
    setStep("piece_fenetres");
    addBotMessage("Quel type de fenêtres se trouvent dans cette pièce ?");
    setQuickButtonOptions(["Simple vitrage", "Double vitrage", "Triple vitrage", "Pas de fenêtre"]);
    setShowQuickButtons(true);
  };

  const askPieceChauffage = () => {
    setStep("piece_chauffage");
    addBotMessage("Quel système de chauffage équipe cette pièce ?");
    setQuickButtonOptions(["Électrique", "Gaz", "Fioul", "Bois", "Pompe à chaleur", "Pas de chauffage"]);
    setShowQuickButtons(true);
  };

  const askAddPiece = () => {
    setStep("add_piece");
    addBotMessage(
      <div className="space-y-2">
        <p>✅ Pièce "<span className="font-semibold text-emerald-600">{currentPiece.nom}</span>" ajoutée !</p>
        <p>Souhaitez-vous ajouter une autre pièce ?</p>
      </div>
    );
    setQuickButtonOptions(["Oui, ajouter une pièce", "Non, terminer"]);
    setShowQuickButtons(true);
  };


  const submitDPERequest = async () => {
    setStep("complete");
    setShowQuickButtons(false);
    addBotMessage("📊 L'IA calcule votre DPE, veuillez patienter...");

    try {
      // 1. PRÉPARATION DES DONNÉES (Format exact attendu par BatimentInput dans schemas.py)
      const payload = {
        infos_generales: {
          annee: dpeData.infos_generales?.annee || 1990,
          departement: dpeData.infos_generales?.departement || "75",
          type_batiment: dpeData.infos_generales?.type_batiment || "Maison",
          altitude: dpeData.infos_generales?.altitude || "inf 400m"
        },
        equipements: {
          type_ventilation: dpeData.equipements?.type_ventilation || None,
          energie_ecs: dpeData.equipements?.energie_ecs || None,
          panneaux_solaires: dpeData.equipements?.panneaux_solaires || false,
          climatisation: dpeData.equipements?.climatisation || false
        },
        // S'il n'y a pas de pièces, on en envoie une par défaut pour éviter que l'API ne plante
        pieces: dpeData.pieces && dpeData.pieces.length > 0 ? dpeData.pieces : [
          {
            nom: "Logement entier",
            surface: 100,
            murs: { type: "non_isole" },
            fenetres: [{ type: "simple_vitrage", quantite: 1 }],
            chauffage: { energie: "Électricité" }
          }
        ]
      };

      console.log("Envoi à l'API DPE :", payload);

      // 2. APPEL À VOTRE API DE PRÉDICTION
      const response = await fetch("http://vard.ai.api.adjysedar.fr:16389/model/predict", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error(`Erreur API: ${response.status}`);
      }

      // 3. RÉCUPÉRATION DE LA RÉPONSE DE L'API
      const apiResult = await response.json();
      console.log("Réponse de l'API DPE :", apiResult);

      // On lit les données que renvoie l'API dans "resultats_dpe"
      const lettreDPE = apiResult.resultats_dpe?.classe_energetique || "D";
      const consoEstimee = apiResult.resultats_dpe?.consommation_estimee || 250;
      const surfaceTotale = apiResult.synthese_batiment?.surface || 100;

      // 4. CONSTRUCTION DU RÉSULTAT VISUEL POUR REACT
      const finalResult: DPEResultType = {
        status: "success",
        synthese_batiment: { 
          surface: surfaceTotale, 
          annee: payload.infos_generales.annee, 
          energie_chauffage: apiResult.synthese_batiment?.energie_chauffage || "Inconnu", 
          isolation_murs_retenue: apiResult.synthese_batiment?.isolation_murs_retenue || "Inconnu" 
        },
        resultats_dpe: { 
          classe_energetique: lettreDPE, 
          consommation_estimee: consoEstimee, 
          unite: "kWh/m²/an", 
          coherence_check: apiResult.resultats_dpe?.coherence_check || "OK" 
        },
        // On récupère les recommandations générées par Gemini depuis votre API !
        recommandations: apiResult.plan_travaux_ia || []
      };

      // 5. AFFICHAGE ET SAUVEGARDE
      setDpeResult(finalResult);
      saveDPEToHistory(finalResult, {
        type: payload.infos_generales.type_batiment,
        annee: payload.infos_generales.annee,
        departement: payload.infos_generales.departement,
      });

      addBotMessage("✅ Diagnostic terminé ! Voici votre résultat.");
      toast.success("Analyse DPE réussie !");

    } catch (error) {
      console.error("Erreur lors de la prédiction :", error);
      addBotMessage("❌ Désolé, une erreur technique est survenue lors de l'analyse avec le serveur.");
      toast.error("Erreur de connexion avec l'IA.");
    }
  };

 /* const submitDPERequest = async () => {
    setStep("complete");
    setShowQuickButtons(false);
    setIsLoading(true);

    addBotMessage(
      <div className="space-y-2">
        <p className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-emerald-600 animate-pulse" />
          Analyse en cours...
        </p>
        <p className="text-sm text-gray-600">Je calcule votre diagnostic DPE</p>
      </div>
    );

    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 2500));
      
      // MODE DÉMO : Génération de résultats mockés
      // Pour activer le backend complet, décommenter saveDPEToBackend() ci-dessous
      const mockResult: DPEResultType = {
        status: "success",
        synthese_batiment: {
          surface: dpeData.pieces?.reduce((acc, p) => acc + (p.surface || 0), 0) || 100,
          annee: dpeData.infos_generales?.annee || 1990,
          energie_chauffage: dpeData.pieces?.[0]?.chauffage?.energie || "Électricité",
          isolation_murs_retenue: dpeData.pieces?.[0]?.murs?.type || "isole_interieur",
        },
        resultats_dpe: {
          classe_energetique: "C",
          consommation_estimee: 185,
          unite: "kWh/m²/an",
          coherence_check: "OK",
        },
        recommandations: [
          {
            titre: "Isolation des combles",
            description: "Améliorer l'isolation de la toiture pour réduire les déperditions thermiques",
            cout_estime: "5000 €",
            impact_energetique: "Moyen",
          },
          {
            titre: "Remplacement des fenêtres",
            description: "Installer du double vitrage performant",
            cout_estime: "8000 €",
            impact_energetique: "Fort",
          },
          {
            titre: "Installation d'un thermostat",
            description: "Optimiser la gestion du chauffage",
            cout_estime: "200 €",
            impact_energetique: "Faible",
          },
        ],
      };

      setDpeResult(mockResult);
      
      // Prepare building info
      const buildingInfo = {
        type: dpeData.infos_generales?.type_batiment || "Maison",
        annee: dpeData.infos_generales?.annee || 1990,
        departement: dpeData.infos_generales?.departement || "",
      };
      
      // Save to localStorage for backward compatibility
      saveDPEToHistory(mockResult, buildingInfo);
      
      // Notification mode démo
      toast.info("💡 Mode démo : Les données sont sauvegardées localement uniquement", {
        duration: 4000,
      });

      addBotMessage(
        <div className="space-y-2">
          <p className="text-lg font-semibold text-emerald-600">🎉 Diagnostic terminé !</p>
          <p>Voici les résultats de votre analyse énergétique.</p>
        </div>
      );

      setIsLoading(false);
    } catch (error) {
      console.error("Error completing diagnostic:", error);
      setIsLoading(false);
      toast.error("Une erreur s'est produite lors du diagnostic");
      
      addBotMessage(
        <div className="space-y-2">
          <p className="text-lg font-semibold text-red-600">❌ Erreur</p>
          <p>Une erreur s'est produite. Veuillez réessayer.</p>
        </div>
      );
    }
  }; */

  const mapMurType = (input: string): TypeMur => {
    if (input === "Murs non isolés") return "non_isole";
    if (input === "Isolation extérieure") return "isole_exterieur";
    return "isole_interieur";
  };

  const mapEnergie = (input: string): TypeEnergie => {
    if (["Électricité", "Gaz", "Fioul", "Bois", "Pompe à chaleur"].includes(input)) {
      return input as TypeEnergie;
    }
    return "Électricité";
  };

  const handleQuickButton = (value: string) => {
    addUserMessage(value);
    setShowQuickButtons(false);

    switch (step) {
      case "type_batiment":
        setDpeData({
          ...dpeData,
          infos_generales: {
            ...dpeData.infos_generales!,
            type_batiment: value as "Maison" | "Appartement",
          },
        });
        setTimeout(() => askAnnee(), 500);
        break;

      case "altitude":
        setDpeData({
          ...dpeData,
          infos_generales: {
            ...dpeData.infos_generales!,
            altitude: value as "inf 400m" | "400-800m" | "sup 800m",
          },
        });
        setTimeout(() => askPhotoOption(), 500);
        break;

      case "photo_option":
        if (value === "Oui, ajouter des photos") {
          handlePhotoUpload();
        } else {
          setTimeout(() => askVentilation(), 500);
        }
        break;

      case "ventilation":
        setDpeData({
          ...dpeData,
          equipements: {
            ...dpeData.equipements!,
            type_ventilation: value,
          },
        });
        setTimeout(() => askEnergieECS(), 500);
        break;

      case "energie_ecs":
        setDpeData({
          ...dpeData,
          equipements: {
            ...dpeData.equipements!,
            energie_ecs: value,
          },
        });
        setTimeout(() => askPanneauxSolaires(), 500);
        break;

      case "panneaux_solaires":
        setDpeData({
          ...dpeData,
          equipements: {
            ...dpeData.equipements!,
            panneaux_solaires: value === "Oui",
          },
        });
        setTimeout(() => askClimatisation(), 500);
        break;

      case "climatisation":
        setDpeData({
          ...dpeData,
          equipements: {
            ...dpeData.equipements!,
            climatisation: value === "Oui",
          },
        });
        setTimeout(() => askPiecesIntro(), 500);
        break;

      case "piece_nom":
        setCurrentPiece({ ...currentPiece, nom: value });
        setTimeout(() => askPieceSurface(), 500);
        break;

      case "piece_murs":
        setCurrentPiece({ ...currentPiece, type_murs: value });
        setTimeout(() => askPieceFenetres(), 500);
        break;

      case "piece_fenetres":
        setCurrentPiece({ ...currentPiece, type_fenetres: value });
        setTimeout(() => askPieceChauffage(), 500);
        break;

      case "piece_chauffage":
        const murType = mapMurType(currentPiece.type_murs || "");
        const chauffageEnergie = mapEnergie(value);

        const completePiece: Piece = {
          nom: currentPiece.nom || "Pièce",
          surface: currentPiece.surface || 0,
          murs: { type: murType },
          fenetres: [
            {
              type: currentPiece.type_fenetres || "Simple vitrage",
              surface: (currentPiece.surface || 10) * 0.15,
            },
          ],
          chauffage: { energie: chauffageEnergie },
        };

        setDpeData({
          ...dpeData,
          pieces: [...(dpeData.pieces || []), completePiece],
        });
        setCurrentPiece({});
        setTimeout(() => askAddPiece(), 500);
        break;

      case "add_piece":
        if (value === "Oui, ajouter une pièce") {
          setTimeout(() => askPieceNom(), 500);
        } else {
          submitDPERequest();
        }
        break;
    }
  };

  const handleChatInput = (value: string) => {
    addUserMessage(value);

    switch (step) {
      case "annee":
        const year = parseInt(value);
        if (isNaN(year) || year < 1800 || year > new Date().getFullYear()) {
          addBotMessage("⚠️ Veuillez entrer une année valide.");
          return;
        }
        setDpeData({
          ...dpeData,
          infos_generales: { ...dpeData.infos_generales!, annee: year },
        });
        setTimeout(() => askDepartement(), 500);
        break;

      case "departement":
        setDpeData({
          ...dpeData,
          infos_generales: { ...dpeData.infos_generales!, departement: value },
        });
        setTimeout(() => askAltitude(), 500);
        break;

      case "piece_surface":
        const surface = parseFloat(value);
        if (isNaN(surface) || surface <= 0) {
          addBotMessage("⚠️ Veuillez entrer une surface valide en m².");
          return;
        }
        setCurrentPiece({ ...currentPiece, surface });
        setTimeout(() => askPieceMurs(), 500);
        break;
    }
  };

  const handleRestart = () => {
    setMessages([]);
    setStep("welcome");
    setDpeData({
      infos_generales: {
        annee: 0,
        departement: "",
        type_batiment: "Maison",
        altitude: "inf 400m",
      },
      equipements: {
        type_ventilation: "",
        energie_ecs: "",
        panneaux_solaires: false,
        climatisation: false,
      },
      pieces: [],
    });
    setCurrentPiece({});
    setDpeResult(null);
    setShowQuickButtons(false);

    setTimeout(() => {
      addBotMessage(
        <div className="space-y-3">
          <p className="text-lg">👋 Bonjour <span className="font-semibold text-emerald-600">{user?.name}</span> !</p>
          <p>Je suis votre assistant intelligent pour estimer le DPE de votre logement.</p>
        </div>
      );
      setTimeout(() => askTypeBatiment(), 1500);
    }, 100);
  };

  const totalSteps = 13;
  const currentStepNumber = {
    welcome: 0,
    type_batiment: 1,
    annee: 2,
    departement: 3,
    altitude: 4,
    photo_option: 5,
    ventilation: 6,
    energie_ecs: 7,
    panneaux_solaires: 8,
    climatisation: 9,
    pieces_intro: 10,
    piece_nom: 11,
    piece_surface: 11,
    piece_murs: 11,
    piece_fenetres: 11,
    piece_chauffage: 11,
    add_piece: 12,
    complete: 13,
  }[step] || 0;

  return (
    <MainLayout>
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header section */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
              Pré-Diagnostic DPE
            </h1>
            <p className="text-gray-600 mt-1">
              Assistant intelligent pour l'estimation de performance énergétique
            </p>
          </div>
          <div className="flex gap-3">
            <Button onClick={handleRestart} variant="outline" className="gap-2">
              <RotateCcw className="w-4 h-4" />
              Recommencer
            </Button>
            {dpeResult && (
              <Button className="gap-2 bg-gradient-to-r from-emerald-600 to-teal-600">
                <Download className="w-4 h-4" />
                Exporter PDF
              </Button>
            )}
          </div>
        </div>

        {/* Progress */}
        <Card className="p-6">
          <StepIndicator 
            currentStep={currentStepNumber} 
            totalSteps={totalSteps}
            steps={conversationSteps}
          />
        </Card>

        {/* Main content */}
        <div className="grid grid-cols-1 lg:grid-cols-1 gap-6">
          {/* Chat interface */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="h-[600px] flex flex-col shadow-lg">
              <div className="flex-1 p-6 overflow-hidden flex flex-col">
                <ChatContainer className="flex-1 pr-2">
                  {messages.map((message) => (
                    <ChatBubble
                      key={message.id}
                      role={message.role}
                      content={message.content}
                      timestamp={message.timestamp}
                    />
                  ))}
                  
                  {showQuickButtons && (
                    <QuickActions
                      options={quickButtonOptions}
                      onSelect={handleQuickButton}
                      disabled={isLoading}
                    />
                  )}
                  <div ref={messagesEndRef} />
                </ChatContainer>
              </div>

              <div className="border-t p-6 bg-gray-50/50">
                <ChatInput
                  onSubmit={handleChatInput}
                  disabled={showQuickButtons || step === "complete"}
                  isLoading={isLoading}
                />
              </div>
            </Card>

            {/* Results Section - Displayed Below Chat */}
            {dpeResult && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="space-y-6"
                ref={resultsRef}
              >
                {/* Results Header */}
                <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-600 p-8 text-white shadow-2xl">
                  <div className="absolute inset-0 bg-grid-white/10" />
                  <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                        <Sparkles className="w-6 h-6" />
                      </div>
                      <div>
                        <h2 className="text-2xl font-bold">Résultats du diagnostic</h2>
                        <p className="text-emerald-50 text-sm">Analyse énergétique complète</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-4 mt-6">
                      <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
                        <p className="text-emerald-100 text-sm">Surface totale</p>
                        <p className="text-2xl font-bold">{dpeResult.synthese_batiment.surface} m²</p>
                      </div>
                      <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
                        <p className="text-emerald-100 text-sm">Année de construction</p>
                        <p className="text-2xl font-bold">{dpeResult.synthese_batiment.annee}</p>
                      </div>
                      <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
                        <p className="text-emerald-100 text-sm">Consommation</p>
                        <p className="text-2xl font-bold">{dpeResult.resultats_dpe.consommation_estimee}</p>
                        <p className="text-xs text-emerald-100">{dpeResult.resultats_dpe.unite}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* DPE Scale Card */}
                <Card className="p-8 shadow-xl border-2 border-emerald-100">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-emerald-600 to-teal-600 flex items-center justify-center text-white font-bold">
                      DPE
                    </div>
                    <div>
                      <h3 className="font-bold text-xl">Classe énergétique</h3>
                      <p className="text-sm text-gray-600">Performance de votre logement</p>
                    </div>
                  </div>
                  <DPEScaleModern
                    classe={dpeResult.resultats_dpe.classe_energetique}
                    consommation={dpeResult.resultats_dpe.consommation_estimee}
                  />
                </Card>

                {/* Recommendations Card */}
                <Card className="p-8 shadow-xl border-2 border-amber-100">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-white font-bold">
                      💡
                    </div>
                    <div>
                      <h3 className="font-bold text-xl">Recommandations d'amélioration</h3>
                      <p className="text-sm text-gray-600">Actions pour optimiser votre logement</p>
                    </div>
                  </div>
                  <div className="space-y-3">
                    {dpeResult.recommandations.map((reco, index) => (
                      <RecommendationCard key={index} {...reco} index={index} />
                    ))}
                  </div>
                </Card>

                {/* Building Details Card */}
                <Card className="p-8 shadow-xl">
                  <h3 className="font-bold text-xl mb-6">Synthèse du bâtiment</h3>
                  <div className="grid grid-cols-2 gap-6">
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
                      value={dpeResult.synthese_batiment.annee?.toString() || 'N/A'}
                      variant="success"
                    />
                  </div>
                </Card>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
