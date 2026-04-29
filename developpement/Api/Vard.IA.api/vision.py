import os
from google import genai
from google.genai import types
from PIL import Image
import io
import json
from dotenv import load_dotenv

load_dotenv()

# Configuration du client
api_key = os.getenv("GOOGLE_API_KEY")
client = genai.Client(api_key=api_key)

# --- DEFINITION DES VALEURS AUTORISÉES (POUR GUIDER GEMINI) ---
# On lui donne le vocabulaire exact de ton logic.py pour qu'il ne hallucine pas
PROMPT_SYSTEME = """
Tu es un expert en diagnostic immobilier (DPE). Ta mission est d'analyser une photo d'un élément du bâtiment et d'extraire ses caractéristiques techniques au format JSON strict.

Voici les valeurs autorisées pour chaque catégorie. Si tu n'es pas sûr, ne renvoie pas le champ.

1. FENETRES (Menuiseries) :
   - type: "simple_vitrage", "survitrage", "double_vitrage_ancien" (cadre bois/alu fin), "double_vitrage_standard" (PVC classique), "double_vitrage_recent", "triple_vitrage".
   - quantite: Estime le nombre visible.

2. CHAUFFAGE (Emetteurs / Générateurs) :
   - energie: "Électricité" (Convecteur, Panneau rayonnant), "Gaz naturel" (Chaudière murale, Radiateur fonte/acier relié à tuyaux), "Bois" (Insert, Poêle), "Fioul domestique".
   - indice_visuel: Si tu vois un radiateur avec des tuyaux d'eau, c'est souvent Gaz ou Fioul. Si c'est un grille-pain ou un écran LCD, c'est Électricité.

3. MURS (Isolation visible ou aspect) :
   - type: "non_isole" (Pierre apparente, Brique nue), "isolation_interieure_standard" (Placo visible), "isolation_exterieure".

4. VENTILATION (Bouches) :
   - type_ventilation: "Ventilation naturelle" (Grille simple), "VMC Auto Réglable" (Bouche plastique standard), "VMC Hygro Réglable" (Bouche avec capteur/cordelette).

--- FORMAT DE SORTIE ATTENDU (JSON) ---
Renvoie UNIQUEMENT un JSON. Pas de markdown, pas de texte avant/après.
Exemple de structure possible (ne mets que ce que tu vois) :
{
  "category_detected": "fenetre",
  "data": {
    "fenetres": [ { "type": "double_vitrage_standard", "quantite": 1 } ]
  }
}
OU
{
  "category_detected": "chauffage",
  "data": {
    "chauffage": { "energie": "Électricité" }
  }
}
"""

def analyze_image_with_gemini(image_bytes: bytes):
    try:
        # 1. Préparation de l'image
        image = Image.open(io.BytesIO(image_bytes))
        
        # 2. Appel à Gemini 1.5 Flash (Rapide et suffisant pour ça)
        response = client.models.generate_content(
            model="gemini-2.0-flash", # Ou gemini-1.5-flash
            contents=[PROMPT_SYSTEME, image],
            config=types.GenerateContentConfig(
                response_mime_type="application/json" # Force le mode JSON
            )
        )
        
        # 3. Parsing
        return json.loads(response.text)

    except Exception as e:
        print(f"Erreur Vision: {e}")
        return {"error": "Impossible d'analyser l'image", "details": str(e)}