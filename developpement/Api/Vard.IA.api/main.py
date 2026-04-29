from fastapi import FastAPI, HTTPException, File, UploadFile
from contextlib import asynccontextmanager
from fastapi.middleware.cors import CORSMiddleware
import joblib
import pandas as pd
import json

# --- IMPORTS LOCAUX ---
from schemas import BatimentInput
from logic import transformer_input_en_dataframe, kwh_to_letter
from vision import analyze_image_with_gemini
from smart_advisor import generer_conseils_ia


models = {}

MODEL_CLASSIFIER_PATH = "models/model_CLASSIFIER_V0.0.2.joblib"
MODEL_REGRESSOR_PATH = "models/model_REGRESSOR_V0.0.2.joblib"
LABEL_ENCODER_PATH = "models/label_encoder_V0.0.2.joblib"

@asynccontextmanager
async def lifespan(app: FastAPI):
    print("⏳ Démarrage de l'API : Chargement des modèles IA...")
    try:
        # Assure-toi que les noms de fichiers correspondent exactement à ce que tu as dans le dossier /models
        models['clf'] = joblib.load(MODEL_CLASSIFIER_PATH)
        models['reg'] = joblib.load(MODEL_REGRESSOR_PATH)
        models['enc'] = joblib.load(LABEL_ENCODER_PATH)
        print("✅ Tous les modèles (Classifieur, Régresseur, Encodeur) sont chargés !")
    except Exception as e:
        print(f"❌ ERREUR FATALE : Impossible de charger les modèles .joblib. Vérifie le dossier 'models/'.\nDétail : {e}")
    
    yield # L'API tourne ici
    
    print("🛑 Arrêt de l'API : Nettoyage mémoire.")
    models.clear()

# --- INITIALISATION DE L'APP ---
app = FastAPI(
    title="API DPE Intelligent & Rénovation",
    description="Prédiction DPE via XGBoost + Analyse Vision + Recommandations Travaux via Gemini.",
    version="3.0",
    lifespan=lifespan,
    docs_url="/model/docs"
)

origins = [
    "http://localhost",
    "http://localhost:3000",  # Souvent utilisé par React
    "http://localhost:4200",  # Souvent utilisé par Angular
    "http://localhost:5173",  # Souvent utilisé par Vite (Vue/React)
    "http://127.0.0.1:3000",
     "*"  # Décommenter cette ligne pour tout autoriser (mode bourrin / dev)
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,        # Liste des origines autorisées
    allow_credentials=True,       # Autoriser les cookies/auth headers
    allow_methods=["*"],          # Autoriser toutes les méthodes (GET, POST, PUT, DELETE...)
    allow_headers=["*"],          # Autoriser tous les headers
)

# ==============================================================================
# ROUTE 1 : VISION IA (Analyse Photo)
# ==============================================================================
@app.post("/model/analyze-photo")
async def analyze_photo_endpoint(file: UploadFile = File(...)):
    """
    Envoie une photo (fenêtre, radiateur...) -> Retourne les infos techniques pour pré-remplir le formulaire.
    """
    try:
        contents = await file.read()
        # Appel au module vision.py (Gemini Vision)
        result = analyze_image_with_gemini(contents)
        
        if "error" in result:
             raise HTTPException(status_code=400, detail=result["details"])

        return {
            "success": True,
            "analysis": result
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur vision : {str(e)}")

# ==============================================================================
# ROUTE 2 : PRÉDICTION & CONSEILS (Le Cœur du Système)
# ==============================================================================
@app.post("/model/predict")
def predict_dpe_endpoint(data: BatimentInput):
    """
    Reçoit les données complètes du bâtiment.
    1. Calcule le DPE (XGBoost).
    2. Génère un plan de travaux (Gemini).
    """
    
    # Vérification que le serveur est bien initialisé
    if 'clf' not in models or 'reg' not in models:
        raise HTTPException(status_code=503, detail="Les modèles IA ne sont pas disponibles.")

    try:
        # --- ÉTAPE 1 : TRANSFORMATION DES DONNÉES ---
        # On récupère le DataFrame pour l'IA (df_ia) ET le dictionnaire lisible (maison_dict)
        df_ia, maison_dict = transformer_input_en_dataframe(data)

        # --- ÉTAPE 2 : PRÉDICTIONS XGBOOST (Cerveau Gauche) ---
        # A. Classification (Lettre)
        idx_lettre = models['clf'].predict(df_ia)
        pred_lettre = models['enc'].inverse_transform(idx_lettre)[0]

        # B. Régression (Consommation)
        pred_kwh = float(models['reg'].predict(df_ia)[0])
        pred_lettre_conso = kwh_to_letter(pred_kwh)

        # --- ÉTAPE 3 : GÉNÉRATION DE CONSEILS (Cerveau Droit) ---
        # On prépare le contexte pour Gemini
        resultat_dpe = {
            "lettre": pred_lettre,
            "conso": int(pred_kwh)
        }
        
        # Appel au module smart_advisor.py
        recommandations = generer_conseils_ia(maison_dict, resultat_dpe)

        # --- ÉTAPE 4 : RÉPONSE FINALE ---
        return {
            "status": "success",
            "synthese_batiment": {
                "surface": maison_dict['surface_habitable_logement'],
                "annee": maison_dict['annee_construction'],
                "energie_chauffage": maison_dict['type_energie_principale_chauffage'],
                "isolation_murs_retenue": maison_dict['qualite_isolation_murs']
            },
            "resultats_dpe": {
                "classe_energetique": pred_lettre,
                "consommation_estimee": round(pred_kwh, 1),
                "unite": "kWh/m²/an",
                "coherence_check": "OK" if pred_lettre == pred_lettre_conso else "Ecart notable entre lettre et conso"
            },
            "plan_travaux_ia": recommandations
        }

    except Exception as e:
        # En prod, on logguerait l'erreur complète
        print(f"Erreur prediction: {e}")
        raise HTTPException(status_code=500, detail=f"Erreur interne lors du calcul : {str(e)}")

# ==============================================================================
# ROUTE DE TEST SIMPLE
# ==============================================================================
@app.get("/model")
def home():
    return {"message": "API DPE Online 🚀. Utilisez /docs pour tester."}

# Bloc pour lancer directement via `python main.py` (optionnel)
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)