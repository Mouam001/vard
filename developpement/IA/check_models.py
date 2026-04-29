import os
from google import genai
from dotenv import load_dotenv

load_dotenv()
api_key = os.getenv("GOOGLE_API_KEY")

if not api_key:
    print("❌ Pas de clé API trouvée.")
    exit()

client = genai.Client(api_key=api_key)

print("🔍 Liste des modèles disponibles pour votre clé :")
print("-" * 30)

try:
    # On parcourt la liste et on affiche juste le nom
    for m in client.models.list():
        # On filtre pour ne garder que les modèles "Gemini" (pas les anciens PaLM)
        if "gemini" in m.name:
            print(f"✅ {m.name}")
            
except Exception as e:
    print(f"❌ Erreur : {e}")