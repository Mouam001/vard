import os
import json
from google import genai
from google.genai import types
from dotenv import load_dotenv

load_dotenv()

api_key = os.getenv("GOOGLE_API_KEY")
client = genai.Client(api_key=api_key)

def generer_conseils_ia(maison_dict, dpe_actuel):
    """
    Utilise Gemini pour générer un plan de travaux structuré exactement pour le frontend React.
    """
    
    # 1. On prépare le contexte technique
    context_tech = json.dumps(maison_dict, indent=2, ensure_ascii=False)
    
    # 2. Le Prompt Système (Version adaptée au format React)
    prompt = f"""
    Tu es un expert en rénovation énergétique. Ton but est de conseiller le propriétaire sur les travaux à réaliser.
    
    CONTEXTE DU BÂTIMENT :
    - DPE Actuel : {dpe_actuel['lettre']} (Conso: {dpe_actuel['conso']} kWh/m²/an)
    - Détails techniques : {context_tech}

    TA MISSION :
    Génère une liste de 3 à 4 recommandations de travaux pertinentes, triées par ordre d'importance physique pour améliorer le DPE.

    RÈGLES DE FORMATAGE (A respecter à la lettre) :
    Pour chaque recommandation, renvoie un objet JSON avec EXACTEMENT ces 4 champs :
    
    1. "titre" : Nom court du travail (ex: "Isolation des combles").
    2. "description" : Explication claire et directe du bénéfice (ex: "Améliorer l'isolation de la toiture pour réduire les déperditions thermiques").
    3. "cout_estime" : Une estimation financière réaliste du coût moyen des travaux, finissant par le symbole € (ex: "5000 €" ou "3000 € - 5000 €").
    4. "impact_energetique" : Choisis UN seul mot parmi cette liste exacte : "Fort", "Moyen", "Faible".
       - "Fort" : Isolation toit/murs, passage à une pompe à chaleur.
       - "Moyen" : Changement des fenêtres, VMC, ballon thermodynamique.
       - "Faible" : Installation d'un thermostat, petites corrections.

    EXEMPLE DE JSON ATTENDU :
    [
      {{
        "titre": "Isolation des combles",
        "description": "Améliorer l'isolation de la toiture pour réduire les déperditions thermiques",
        "cout_estime": "5000 €",
        "impact_energetique": "Fort"
      }}
    ]
    
    Génère uniquement le JSON, sans aucun texte autour.
    """

    try:
        # 3. Appel à Gemini
        response = client.models.generate_content(
            model="gemini-2.0-flash",
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json"
            )
        )
        
        # 4. Parsing
        return json.loads(response.text)

    except Exception as e:
        print(f"❌ Erreur Gemini Advisor : {e}")
        # On renvoie une erreur formatée exactement comme le frontend l'attend
        return [{
            "titre": "Audit énergétique conseillé", 
            "description": "L'IA n'a pas pu générer les conseils automatiquement. Un audit professionnel est recommandé.", 
            "cout_estime": "500 € - 1000 €",
            "impact_energetique": "Moyen"
        }]