import requests
import pandas as pd
import time
import os

BATCH_SIZE = 10000
ADEME_API_KEY = ""

datasets_config = [
     {
        "prefix": "dpe_dataset_raw_existant_ap_2021_", 
        "lines": 13728026,
        "db": "dpe03existant"
    }
]

# ==============================================================================
# 🔗 1. TÉLÉCHARGEMENT INCRÉMENTAL AVEC REPRISE
# ==============================================================================
def fetch_and_save_incremental(filename, limit, db):
    """
    Télécharge et écrit au fur et à mesure dans le fichier.
    Gère la reprise via un fichier temporaire .next
    """
    state_file = f"{filename}.next" # Fichier pour stocker l'URL suivante
    base_url = f"https://data.ademe.fr/data-fair/api/v1/datasets/{db}/lines?size={BATCH_SIZE}"
    
    headers = {
        "x-apiKey": ADEME_API_KEY,
        "User-Agent": "MonProjetDPE/1.0"
    }

    # --- ÉTAPE A : INITIALISATION (REPRISE OU DÉBUT) ---
    next_url = base_url
    current_lines = 0
    
    # Vérifie si on reprend un téléchargement interrompu
    if os.path.exists(state_file) and os.path.exists(filename):
        print(f"🔄 Fichier de reprise trouvé : {state_file}")
        try:
            with open(state_file, 'r') as f:
                saved_url = f.read().strip()
            if saved_url:
                next_url = saved_url
                print("   -> Reprise du téléchargement là où il s'est arrêté.")
                # On compte vite fait les lignes déjà là pour l'affichage (optionnel, peut être lent sur gros fichiers)
                # Pour la performance sur 13M de lignes, on peut sauter le comptage exact ou l'estimer
                current_lines = sum(1 for _ in open(filename)) - 1 
        except Exception as e:
            print(f"   ⚠️ Erreur lecture reprise, on recommence du début : {e}")

    print(f"📡 Démarrage (Déjà acquis : {current_lines} lignes / Objectif : {limit})...")

    # --- ÉTAPE B : BOUCLE DE TÉLÉCHARGEMENT ---
    while current_lines < limit:
        try:
            r = requests.get(next_url, timeout=60)
            
            if r.status_code != 200:
                print(f"⚠️ Pause technique (Code {r.status_code})...")
                time.sleep(5)
                continue

            data_json = r.json()
            results = data_json.get('results', [])

            if not results:
                print("   ⏹ Fin des données disponibles sur l'API.")
                break
            
            # Conversion en DataFrame
            df_batch = pd.DataFrame(results)

            # --- ÉTAPE C : SAUVEGARDE DANS LE CSV ---
            # Si le fichier n'existe pas ou si on est au début (lignes=0), on met l'entête
            # Sinon, on n'écrit pas l'entête (header=False) et on ajoute (mode='a')
            write_header = not os.path.exists(filename)
            
            df_batch.to_csv(filename, mode='a', header=write_header, index=False)
            
            current_lines += len(df_batch)

            # --- ÉTAPE D : SAUVEGARDE DE LA POSITION (NEXT URL) ---
            next_url_api = data_json.get('next')
            
            if next_url_api:
                with open(state_file, 'w') as f:
                    f.write(next_url_api)
                next_url = next_url_api # Mise à jour pour la boucle
            else:
                # Plus de page suivante
                break

            # Feedback visuel
            if current_lines % 50000 < BATCH_SIZE: # Affiche tous les ~50k
                print(f"   ✓ {current_lines} lignes sauvegardées...")

        except Exception as e:
            print(f"❌ Erreur réseau ou écriture : {e}")
            print("   ⏸ Arrêt du script. Relancez-le pour reprendre grâce au fichier .next")
            return # On sort de la fonction, le fichier .next est déjà à jour de la dernière réussite

    # --- ÉTAPE E : NETTOYAGE ---
    # Si on a fini proprement, on supprime le fichier de reprise
    if os.path.exists(state_file):
        os.remove(state_file)
        print("✅ Téléchargement terminé et fichier de reprise nettoyé.")
    
    return filename

# ==============================================================================
# 🚀 2. EXÉCUTION PRINCIPALE
# ==============================================================================
if __name__ == "__main__":
    
    print("--- DÉBUT DU TRAITEMENT SÉCURISÉ ---\n")

    for config in datasets_config:
        current_lines = config['lines']
        current_filename = f"{config['prefix']}{current_lines}.csv"
        db = config['db']
        
        print(f"👉 Traitement pour : {current_filename}")
        
        # On lance le téléchargement intelligent
        fetch_and_save_incremental(current_filename, current_lines, db)
        
        print(f"   📊 Fichier prêt : {current_filename}")

    print("\n--- TOUS LES TRAITEMENTS SONT TERMINÉS ---")
