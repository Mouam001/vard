# import os
# import json
# import time
# from google import genai
# from google.genai import types
# from PIL import Image
# from dotenv import load_dotenv

# # 1. Chargement de la clé
# load_dotenv()
# api_key = os.getenv("GOOGLE_API_KEY")

# if not api_key:
#     print("❌ ERREUR : Clé API manquante.")
#     exit()

# # 2. Configuration Client
# client = genai.Client(api_key=api_key)

# def extract_data_with_gemini(image_path):
#     print(f"🤖 Analyse de {image_path}...")

#     # On charge l'image
#     try:
#         img = Image.open(image_path)
#     except Exception as e:
#         print(f"❌ Impossible d'ouvrir l'image : {e}")
#         return {}

#     prompt_text = """
#     Analyse ce document (DPE ou Facture). Extrais ces données en JSON :
#     {
#         "annee_construction": (int ou null),
#         "surface_habitable_logement": (float ou null),
#         "hauteur_sous_plafond": (float, defaut 2.5),
#         "type_batiment": "maison" ou "appartement",
#         "type_energie_principale_chauffage": Un choix exact PARMI ["Électricité", "Gaz naturel", "Fioul domestique", "Bois – Bûches", "Réseau de Chaleur"],
#         "qualite_isolation_murs": Un choix exact PARMI ["insuffisante", "moyenne", "bonne", "très bonne"],
#         "qualite_isolation_menuiseries": Un choix exact PARMI ["insuffisante", "moyenne", "bonne", "très bonne"]
#     }
    
#     ou sinon extrait les donnees que t'as trouvees dans le document.
#     """

#     # --- BOUCLE DE RÉESSAI (RETRY LOGIC) ---
#     max_retries = 3
#     for attempt in range(max_retries):
#         try:
#             # Appel API
#             response = client.models.generate_content(
#                 model="gemini-2.0-flash", # Si ça plante encore, essayez "gemini-flash-latest"
#                 contents=[img, prompt_text],
#                 config=types.GenerateContentConfig(
#                     response_mime_type="application/json",
#                     temperature=0.1
#                 )
#             )
            
#             # Si succès, on retourne le JSON
#             if response.text:
#                 return json.loads(response.text)
            
#         except Exception as e:
#             error_msg = str(e)
#             # Si c'est l'erreur 429 (Quota), on attend
#             if "429" in error_msg or "RESOURCE_EXHAUSTED" in error_msg:
#                 wait_time = 30 # On attend 30 secondes
#                 print(f"⚠️ Quota dépassé (Tentative {attempt+1}/{max_retries}). Pause de {wait_time}s...")
#                 time.sleep(wait_time)
#             else:
#                 # Si c'est une autre erreur, on affiche et on quitte
#                 print(f"❌ Erreur technique : {e}")
#                 break
    
#     return {}

# # ==========================================
# # TEST
# # ==========================================
# if __name__ == "__main__":
#     image_test = "Mars2021_ProjetNewRapportDPE3_page-0003.jpg" 
    
#     if os.path.exists(image_test):
#         resultat = extract_data_with_gemini(image_test)
        
#         if resultat:
#             print("\n✅ SUCCÈS ! Voici les données extraites :")
#             print(json.dumps(resultat, indent=4, ensure_ascii=False))
#         else:
#             print("\n❌ Échec après plusieurs tentatives.")
#     else:
#         print(f"❌ Image introuvable : {image_test}")

import os
import json
from google import genai
from google.genai import types
from PIL import Image
from dotenv import load_dotenv

load_dotenv()
api_key = os.getenv("GOOGLE_API_KEY")
client = genai.Client(api_key=api_key)

# Vos listes strictes pour éviter que l'IA invente des mots
VALEURS_MURS = ["insuffisante", "moyenne", "bonne", "très bonne"]
VALEURS_FENETRES = ["simple vitrage", "double vitrage", "triple vitrage", "bonne", "insuffisante"]
VALEURS_ENERGIE = ["Électricité", "Gaz naturel", "Fioul domestique", "Bois", "Réseau de chaleur"]

def universal_scanner(image_path):
    print(f"👁️  Scanner Universel analyse : {image_path}...")

    try:
        image = Image.open(image_path)
    except Exception as e:
        return {"error": f"Image illisible: {e}"}

    # --- LE PROMPT "CERVEAU TOTAL" ---
    prompt = f"""
    Tu es un auditeur énergétique expert. Ton but est d'extraire des données techniques à partir de n'importe quel document ou photo.

    ÉTAPE 1 : IDENTIFICATION
    Détermine le type d'image parmi : ["FACTURE", "BATIMENT_INTERIEUR", "BATIMENT_EXTERIEUR", "EQUIPEMENT_TECHNIQUE", "AUTRE"]

    ÉTAPE 2 : EXTRACTION INTELLIGENTE
    Selon le type, extrais les informations suivantes (si visibles).
    
    CAS A : C'est une FACTURE (EDF, ENGIE, etc.)
    - Identifie le 'type_energie_principale_chauffage' (Doit être dans cette liste : {VALEURS_ENERGIE}).
    - Identifie l'année de référence si visible (pour l'ancienneté).
    
    CAS B : C'est un BATIMENT (Mur, Fenêtre, Façade)
    - 'qualite_isolation_menuiseries' (Liste : {VALEURS_FENETRES})
    - 'qualite_isolation_murs' (Liste : {VALEURS_MURS})
    - 'annee_construction' (Estimation visuelle approximative : ex 1970, 1990, 2010).
    - 'type_batiment' (maison ou appartement).

    CAS C : C'est un EQUIPEMENT (Chaudière, Pompe à chaleur, Radiateur)
    - 'type_energie_principale_chauffage' (Déduis-le : radiateur avec fil = Électricité, Chaudière avec tuyau jaune = Gaz).
    
    FORMAT DE RÉPONSE ATTENDU (JSON STRICT) :
    {{
        "type_detecte": "LE_TYPE_TROUVE",
        "confiance": "haute/moyenne/basse",
        "data_extraite": {{
             "type_energie_principale_chauffage": "...",
             "qualite_isolation_murs": "...",
             "qualite_isolation_menuiseries": "...",
             "annee_construction": 1990,
             "type_batiment": "..."
        }},
        "analyse_textuelle": "Une courte phrase expliquant ce que tu as vu."
    }}
    
    Règle d'or : Si un champ n'est pas visible (ex: pas de mur sur une facture), mets null.
    """

    try:
        response = client.models.generate_content(
            model="gemini-2.0-flash", 
            contents=[prompt, image],
            config=types.GenerateContentConfig(response_mime_type="application/json")
        )
        return json.loads(response.text)

    except Exception as e:
        print(f"❌ Erreur Gemini : {e}")
        return {}

# --- TESTEUR MULTI-CAS ---
if __name__ == "__main__":
    # Testez avec différents fichiers ici !
    fichiers_test = ["IMG_0124.jpeg"]
    
    for f in fichiers_test:
        if os.path.exists(f):
            res = universal_scanner(f)
            print(f"\n--- Résultat pour {f} ---")
            print(json.dumps(res, indent=2, ensure_ascii=False))