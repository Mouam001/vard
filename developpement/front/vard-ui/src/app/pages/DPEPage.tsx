import { useState, useRef, useEffect } from "react";
import { Send, Home, Trash2, LogOut } from "lucide-react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { ChatMessage, type Message } from "../components/ChatMessage";
import { QuickButtons } from "../components/QuickButtons";
import { SinglePhotoUpload } from "../components/SinglePhotoUpload";
import { DPEResult } from "../components/DPEResult";
import { ProgressBar } from "../components/ProgressBar";
import { HistoryModal, saveDPEToHistory } from "../components/HistoryModal";
import type { DPERequest, DPEResult as DPEResultType, Piece, TypeMur, TypeEnergie } from "../types/dpe";
import { toast } from "sonner";
import { Toaster } from "../components/ui/sonner";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate } from "react-router";
import imagelogo from "../assets/image-logo.png";

type ConversationStep =
  | "welcome"
  | "type_batiment"
  | "annee"
  | "departement"
  | "altitude"
  | "photo_option"
  | "photo_facade"
  | "photo_fenetre"
  | "photo_chauffage"
  | "photo_combles"
  | "verify_photo"    // NOUVEAU: Étape de vérification de l'IA
  | "correct_photo"   // NOUVEAU: Étape de correction manuelle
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

// Type temporaire pour la construction d'une pièce avant validation
interface DraftPiece {
  nom?: string;
  surface?: number;
  type_murs?: string;
  type_fenetres?: string;
  type_chauffage?: string;
}

export function DPEPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [step, setStep] = useState<ConversationStep>("welcome");
  
  // NOUVEAU : États pour stocker temporairement l'analyse et la prochaine étape
  const [pendingAnalysis, setPendingAnalysis] = useState<any>(null);
  const [nextStepAfterVerify, setNextStepAfterVerify] = useState<ConversationStep>("welcome");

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
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messageIdCounter = useRef(0);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    // Message de bienvenue
    addBotMessage(
      <div>
        <p className="mb-2">👋 Bonjour {user?.name} ! Je suis votre assistant VARD.</p>
        <p className="mb-3">Je vais vous aider à obtenir un <strong>pré-diagnostic</strong> de la performance énergétique de votre logement en quelques questions.</p>
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mt-3">
          <p className="text-sm text-amber-800">
            ⚠️ <strong>Important :</strong> Cette estimation est un pré-diagnostic à titre indicatif. 
            Pour un diagnostic DPE officiel et réglementaire, vous devez faire appel à un diagnostiqueur certifié.
          </p>
        </div>
      </div>
    );
    setTimeout(() => {
      askTypeBatiment();
    }, 1000);
  }, []);

  const addBotMessage = (content: string | React.ReactNode) => {
    messageIdCounter.current += 1;
    const message: Message = {
      id: `bot-${messageIdCounter.current}`,
      role: "bot",
      content,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, message]);
  };

  const addUserMessage = (content: string) => {
    messageIdCounter.current += 1;
    const message: Message = {
      id: `user-${messageIdCounter.current}`,
      role: "user",
      content,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, message]);
  };

  // NOUVEAU : Fonction utilitaire pour rediriger vers la bonne étape après vérification
  const goToStep = (targetStep: ConversationStep) => {
    if (targetStep === "photo_fenetre") askPhotoFenetre();
    else if (targetStep === "photo_chauffage") askPhotoChauffage();
    else if (targetStep === "photo_combles") askPhotoCombles();
    else if (targetStep === "ventilation") askVentilation();
  };

  // NOUVEAU : Fonction pour gérer le retour de l'IA (JSON)
  const handlePhotoAnalysisResult = (data: any, nextStep: ConversationStep) => {
    setPendingAnalysis(data);
    setNextStepAfterVerify(nextStep);
    setStep("verify_photo");

    let details = "Aucune donnée lisible.";
    try {
      if (data?.analysis?.category_detected) {
         const category = data.analysis.category_detected;
         const analysisData = data.analysis.data;
         
         if (category === "fenetre" && analysisData.fenetres) {
           details = analysisData.fenetres.map((f: any) => 
             `🪟 Type: ${f.type.replace(/_/g, ' ')}\n🔢 Quantité estimée: ${f.quantite}`
           ).join("\n\n");
         } else {
           // Fallback pour afficher proprement n'importe quel autre JSON retourné
           details = JSON.stringify(analysisData, null, 2).replace(/["{}]/g, '');
         }
      }
    } catch (e) {
      details = "Analyse illisible ou format inattendu.";
    }

    addBotMessage(
      <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-3 my-2 shadow-sm">
        <p className="font-semibold text-indigo-800 mb-2">🤖 L'IA a analysé votre photo :</p>
        <pre className="text-sm whitespace-pre-wrap font-sans text-gray-700 bg-white p-2 rounded border border-indigo-100 mb-3">
          {details}
        </pre>
        <p className="text-sm font-medium text-indigo-900">Ce résultat est-il correct ?</p>
      </div>
    );
    
    setQuickButtonOptions(["✅ Oui, c'est correct", "✏️ Non, modifier"]);
    setShowQuickButtons(true);
  };


  const askTypeBatiment = () => {
    setStep("type_batiment");
    addBotMessage("Quel est le type de votre bâtiment ?");
    setQuickButtonOptions(["Maison", "Appartement"]);
    setShowQuickButtons(true);
  };

  const askAnnee = () => {
    setStep("annee");
    addBotMessage("En quelle année votre logement a-t-il été construit ? (année au format YYYY)");
    setShowQuickButtons(false);
  };

  const askDepartement = () => {
    setStep("departement");
    addBotMessage("Dans quel département se trouve votre logement ? (numéro du département, ex: 75)");
    setShowQuickButtons(false);
  };

  const askAltitude = () => {
    setStep("altitude");
    addBotMessage("À quelle altitude se situe votre logement ?");
    setQuickButtonOptions(["inf 400m", "400-800m", "sup 800m"]);
    setShowQuickButtons(true);
  };

  const askPhotoOption = () => {
    setStep("photo_option");
    addBotMessage(
      <div>
        <p className="mb-2">Souhaitez-vous ajouter des photos de votre logement pour une analyse plus précise ?</p>
        <p className="text-sm text-gray-600">Je vous guiderai pour prendre les photos importantes une par une.</p>
      </div>
    );
    setQuickButtonOptions(["Oui, ajouter des photos", "Non, continuer sans photos"]);
    setShowQuickButtons(true);
  };

  const askPhotoFacade = () => {
    setStep("photo_facade");
    setShowQuickButtons(false);
    addBotMessage(
      <div>
        <p className="mb-3 font-semibold">📸 Photo 1/4 : Façade du bâtiment</p>
        <p className="mb-2">Prenez une photo de la façade de votre logement.</p>
        <p className="text-sm text-gray-600 mb-3">Cela nous aide à analyser le type de construction et l'état général.</p>
        <SinglePhotoUpload
          photoType="façade"
          onPhotoAnalyzed={(data) => {
            toast.success("Photo de la façade envoyée !");
            handlePhotoAnalysisResult(data, "photo_fenetre"); // MODIFIÉ
          }}
        />
      </div>
    );
  };

  const askPhotoFenetre = () => {
    setStep("photo_fenetre");
    setShowQuickButtons(false);
    addBotMessage(
      <div>
        <p className="mb-3 font-semibold">📸 Photo 2/4 : Fenêtres</p>
        <p className="mb-2">Prenez une photo d'une fenêtre représentative.</p>
        <p className="text-sm text-gray-600 mb-3">Nous analyserons le type de vitrage et l'isolation.</p>
        <SinglePhotoUpload
          photoType="fenêtre"
          onPhotoAnalyzed={(data) => {
            toast.success("Photo des fenêtres envoyée !");
            handlePhotoAnalysisResult(data, "photo_chauffage"); // MODIFIÉ
          }}
        />
      </div>
    );
  };

  const askPhotoChauffage = () => {
    setStep("photo_chauffage");
    setShowQuickButtons(false);
    addBotMessage(
      <div>
        <p className="mb-3 font-semibold">📸 Photo 3/4 : Système de chauffage</p>
        <p className="mb-2">Prenez une photo de votre système de chauffage principal.</p>
        <p className="text-sm text-gray-600 mb-3">(Radiateur, chaudière, pompe à chaleur...)</p>
        <SinglePhotoUpload
          photoType="chauffage"
          onPhotoAnalyzed={(data) => {
            toast.success("Photo du chauffage envoyée !");
            handlePhotoAnalysisResult(data, "photo_combles"); // MODIFIÉ
          }}
        />
      </div>
    );
  };

  const askPhotoCombles = () => {
    setStep("photo_combles");
    setShowQuickButtons(false);
    addBotMessage(
      <div>
        <p className="mb-3 font-semibold">📸 Photo 4/4 : Combles ou isolation</p>
        <p className="mb-2">Si possible, prenez une photo de vos combles ou de l'isolation visible.</p>
        <p className="text-sm text-gray-600 mb-3">Sinon, vous pouvez sauter cette étape.</p>
        <SinglePhotoUpload
          photoType="combles"
          onPhotoAnalyzed={(data) => {
            toast.success("Photo des combles envoyée !");
            handlePhotoAnalysisResult(data, "ventilation"); // MODIFIÉ
          }}
        />
        <Button
          variant="ghost"
          size="sm"
          className="mt-2 w-full"
          onClick={() => {
            addUserMessage("Passer cette photo");
            addBotMessage("Pas de problème, nous continuons sans cette photo.");
            setTimeout(() => askVentilation(), 500);
          }}
        >
          Passer cette photo →
        </Button>
      </div>
    );
  };

  const handlePhotoUpload = () => {
    askPhotoFacade();
  };

  const askVentilation = () => {
    setStep("ventilation");
    addBotMessage("Quel est le type de ventilation de votre logement ?");
    setQuickButtonOptions([
      "Naturelle",
      "VMC simple flux",
      "VMC double flux",
      "Pas de ventilation",
    ]);
    setShowQuickButtons(true);
  };

  const askEnergieECS = () => {
    setStep("energie_ecs");
    addBotMessage("Quelle est l'énergie utilisée pour l'eau chaude sanitaire (ECS) ?");
    setQuickButtonOptions([
      "Électricité",
      "Gaz",
      "Fioul",
      "Bois",
      "Pompe à chaleur",
      "Solaire",
    ]);
    setShowQuickButtons(true);
  };

  const askPanneauxSolaires = () => {
    setStep("panneaux_solaires");
    addBotMessage("Avez-vous des panneaux solaires installés ?");
    setQuickButtonOptions(["Oui", "Non"]);
    setShowQuickButtons(true);
  };

  const askClimatisation = () => {
    setStep("climatisation");
    addBotMessage("Disposez-vous d'une climatisation ?");
    setQuickButtonOptions(["Oui", "Non"]);
    setShowQuickButtons(true);
  };

  const askPiecesIntro = () => {
    setStep("pieces_intro");
    addBotMessage(
      <div>
        <p className="mb-2">Parfait ! Maintenant, décrivons les pièces de votre logement.</p>
        <p>Commençons par la première pièce.</p>
      </div>
    );
    setTimeout(() => askPieceNom(), 1000);
  };

  const askPieceNom = () => {
    setStep("piece_nom");
    addBotMessage("Quel est le nom/type de cette pièce ?");
    setQuickButtonOptions([
      "Salon",
      "Cuisine",
      "Chambre",
      "Salle de bain",
      "Bureau",
      "Autre",
    ]);
    setShowQuickButtons(true);
  };

  const askPieceSurface = () => {
    setStep("piece_surface");
    addBotMessage("Quelle est la surface de cette pièce en m² ?");
    setShowQuickButtons(false);
  };

  const askPieceMurs = () => {
    setStep("piece_murs");
    addBotMessage("Quel est le type d'isolation des murs de cette pièce ?");
    setQuickButtonOptions([
      "Murs isolés",
      "Murs non isolés",
      "Isolation extérieure",
      "Isolation intérieure",
    ]);
    setShowQuickButtons(true);
  };

  const askPieceFenetres = () => {
    setStep("piece_fenetres");
    addBotMessage("Quel est le type de fenêtres dans cette pièce ?");
    setQuickButtonOptions([
      "Simple vitrage",
      "Double vitrage",
      "Triple vitrage",
      "Pas de fenêtre",
    ]);
    setShowQuickButtons(true);
  };

  const askPieceChauffage = () => {
    setStep("piece_chauffage");
    addBotMessage("Quel est le type de chauffage dans cette pièce ?");
    setQuickButtonOptions([
      "Électrique",
      "Gaz",
      "Fioul",
      "Bois",
      "Pompe à chaleur",
      "Pas de chauffage",
    ]);
    setShowQuickButtons(true);
  };

  const askAddPiece = () => {
    setStep("add_piece");
    addBotMessage(
      `Pièce "${currentPiece.nom}" ajoutée avec succès ! Voulez-vous ajouter une autre pièce ?`
    );
    setQuickButtonOptions(["Oui, ajouter une pièce", "Non, terminer"]);
    setShowQuickButtons(true);
  };

  const submitDPERequest = async () => {
    setStep("complete");
    setShowQuickButtons(false);

    addBotMessage(
      <div>
        <p className="mb-2">📊 Analyse en cours...</p>
        <p className="text-sm text-gray-600">
          Je collecte toutes les informations et calcule votre DPE.
        </p>
      </div>
    );

    // Simulation de l'appel API avec des données mockées
    setTimeout(() => {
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
      saveDPEToHistory(
        mockResult,
        {
          type: dpeData.infos_generales?.type_batiment || "Maison",
          annee: dpeData.infos_generales?.annee || 1990,
          departement: dpeData.infos_generales?.departement || "",
        }
      );

      addBotMessage(
        <div>
          <p className="mb-2">✅ Diagnostic terminé !</p>
          <p>Voici le résultat de votre DPE :</p>
        </div>
      );

      toast.success("Diagnostic DPE terminé avec succès !");
    }, 2000);
  };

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
      // NOUVEAU: Logique de la vérification par boutons
      case "verify_photo":
        if (value === "✅ Oui, c'est correct") {
          addBotMessage("Parfait, j'enregistre cette information.");
          // TODO: Ici, vous pourriez enregistrer le pendingAnalysis dans dpeData selon le type (fenetre, facade...)
          setTimeout(() => goToStep(nextStepAfterVerify), 800);
        } else {
          setStep("correct_photo");
          addBotMessage("Que devrais-je corriger ? (Tapez la valeur correcte dans la barre de saisie en bas)");
          setShowQuickButtons(false);
        }
        break;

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
              surface: (currentPiece.surface || 10) * 0.15
            }
          ],
          chauffage: { energie: chauffageEnergie }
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userInput = input.trim();
    addUserMessage(userInput);
    setInput("");

    switch (step) {
      // NOUVEAU: Logique si l'utilisateur rectifie le résultat de l'IA manuellement
      case "correct_photo":
        addBotMessage(`C'est noté, j'ai corrigé avec : "${userInput}"`);
        // TODO: Ici, vous pourriez enregistrer la correction 'userInput' dans votre dpeData
        setTimeout(() => goToStep(nextStepAfterVerify), 800);
        break;

      case "annee":
        const year = parseInt(userInput);
        if (isNaN(year) || year < 1800 || year > new Date().getFullYear()) {
          addBotMessage("Veuillez entrer une année valide.");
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
          infos_generales: { ...dpeData.infos_generales!, departement: userInput },
        });
        setTimeout(() => askAltitude(), 500);
        break;

      case "piece_surface":
        const surface = parseFloat(userInput);
        if (isNaN(surface) || surface <= 0) {
          addBotMessage("Veuillez entrer une surface valide en m².");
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
    messageIdCounter.current = 0;

    setTimeout(() => {
      addBotMessage(
        <div>
          <p className="mb-2">👋 Bonjour {user?.name} ! Je suis votre assistant VARD.</p>
          <p>Je vais vous aider à estimer la performance énergétique de votre logement en quelques questions.</p>
        </div>
      );
      setTimeout(() => askTypeBatiment(), 1000);
    }, 100);
  };

  const handleLogout = () => {
    logout();
    navigate("/");
    toast.success("Déconnexion réussie");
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
    <div className="flex flex-col h-screen bg-gradient-to-br from-blue-50 to-green-50">
      {/* Header */}
      <header className="bg-white border-b shadow-sm p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <a href="/" className="flex items-center gap-2">
            <img src={imagelogo} alt="VARD" className="h-10 w-auto"/>
          </a>
          <div>
            <h1 className="font-bold text-xl">VARD</h1>
            <p className="text-sm text-gray-600">Pré-diagnostic énergétique</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-600">👤 {user?.name}</span>
          <HistoryModal />
          <Button
            onClick={handleRestart}
            variant="outline"
            size="sm"
            className="gap-2"
          >
            <Trash2 className="w-4 h-4" />
            Nouveau diagnostic
          </Button>
          <Button
            onClick={handleLogout}
            variant="ghost"
            size="sm"
            className="gap-2"
          >
            <LogOut className="w-4 h-4" />
            Déconnexion
          </Button>
        </div>
      </header>

      {/* Progress Bar */}
      <ProgressBar currentStep={currentStepNumber} totalSteps={totalSteps} />

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
          <ChatMessage key={message.id} message={message} />
        ))}

        {showQuickButtons && (
          <QuickButtons options={quickButtonOptions} onSelect={handleQuickButton} />
        )}

        {dpeResult && <DPEResult result={dpeResult} />}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="border-t bg-white p-4">
        <form onSubmit={handleSubmit} className="flex gap-2 max-w-4xl mx-auto">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Tapez votre réponse..."
            className="flex-1"
            disabled={showQuickButtons || step === "complete"}
          />
          <Button
            type="submit"
            size="icon"
            disabled={!input.trim() || showQuickButtons || step === "complete"}
          >
            <Send className="w-4 h-4" />
          </Button>
       </form>
      </div>
    </div>
  );
}