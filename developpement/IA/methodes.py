import requests
import pandas as pd
import joblib
import numpy as np
import time
import os
import json
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer
from dotenv import load_dotenv


from consts import OPTIONS, COLS_NO_OPTION,  DATA_FILENAME, TOTAL_LINES_WANTED, BATCH_SIZE, COLS_TO_DROP, NUMERIC_COLS, CATEGORICAL_COLS, MODEL_FILENAME, URL, ADEME_API_KEY_LABEL

def fetch_data_from_api(limit):
    load_dotenv()
    ADEME_API_KEY = os.getenv(ADEME_API_KEY_LABEL)
    """Télécharge depuis l'ADEME si on n'a pas le fichier local"""
    print(f"📡 Démarrage du téléchargement API (Objectif : {limit} lignes)...")
    url = URL
    headers = {
        "x-apiKey": ADEME_API_KEY,
        "User-Agent": "MonProjetDPE/1.0"
    }
    
    all_data = []
    

    while len(all_data) < limit:
        try:
            r = requests.get(url, headers=headers, timeout=30)
            if r.status_code != 200:
                print(f"⚠️ Erreur API (Code {r.status_code}) : {r.text}")
                time.sleep(2)
                continue

            data_json = r.json()
            results = data_json.get('results', [])

            if not results: break
            all_data.extend(results)
            print(f"   ✓ {len(all_data)} / {limit} lignes...")

            url = data_json.get('next')
            if not url: break
        except Exception as e:
            print(f"❌ Erreur réseau : {e}")
            break

    return pd.DataFrame(all_data)


def get_data_smart(filename):
    # Vérifie si le fichier CSV existe déjà
    if os.path.exists(filename):
        print(f"📂 Fichier local '{filename}' trouvé !")
        print("   -> Chargement depuis le disque (très rapide)...")
        df = pd.read_csv(filename)
    else:
        print(f"🌍 Fichier local introuvable. Téléchargement nécessaire...")
        #df = fetch_data_from_api(TOTAL_LINES_WANTED)

        # SAUVEGARDE ICI POUR LA PROCHAINE FOIS
        if not df.empty:
            print(f"💾 Sauvegarde des données dans '{filename}'...")
            df.to_csv(filename, index=False)

    return df

def get_data(filename):
    # Vérifie si le fichier CSV existe déjà
    if os.path.exists(filename):
        df = pd.read_csv(filename)
        return df
    print("File not found")
    return df.empty()
    

def pipeline_ia(df, model_params):
    # 1. Séparation
    X = df.drop('etiquette_dpe', axis=1, errors='ignore')
    y = df['etiquette_dpe']

    # 2. Auto-détection
    final_numeric = X.select_dtypes(include=['int64', 'float64']).columns.tolist()
    final_categorical = X.select_dtypes(include=['object', 'category']).columns.tolist()
    
    print(f"ℹ️ Auto-détection : {len(final_numeric)} numériques, {len(final_categorical)} catégorielles.")

    # --- 🚨 CORRECTION DU CRASH ICI 🚨 ---
    # On force toutes les colonnes catégorielles en String pour éviter le mélange int/str/float
    for col in final_categorical:
        # On convertit tout en texte. Même les "NaN" deviennent la chaine de caractère "nan"
        X[col] = X[col].astype(str) 
        
        # (Optionnel) Si vous voulez que "nan" redevienne un vrai vide pour le SimpleImputer :
        # import numpy as np
        # X[col] = X[col].replace('nan', np.nan) 
    # -------------------------------------

    # 3. Création du Préprocesseur
    preprocessor = ColumnTransformer(transformers=[
        ('num', Pipeline(steps=[
            ('imputer', SimpleImputer(strategy='median')),
            ('scaler', StandardScaler())
        ]), final_numeric),

        ('cat', Pipeline(steps=[
            # Note : Si on a convertit les NaN en "nan" (string) juste au dessus, 
            # le SimpleImputer va voir "nan" comme une catégorie. 
            # C'est souvent acceptable. Sinon il remplacera les vrais np.nan.
            ('imputer', SimpleImputer(strategy='most_frequent')), 
            ('onehot', OneHotEncoder(handle_unknown='ignore', sparse_output=True))
        ]), final_categorical)
    ])

    model_pipeline = Pipeline(steps=[
        ('preprocessor', preprocessor),
        ('classifier', RandomForestClassifier(**model_params))
    ])
    
    return X, y, model_pipeline

# def pipeline_ia(df, model_params):
#     X = df.drop('etiquette_dpe', axis=1)
#     y = df['etiquette_dpe']

#     final_numeric = [c for c in NUMERIC_COLS if c in X.columns]
#     final_categorical = [c for c in CATEGORICAL_COLS if c in X.columns]

#     preprocessor = ColumnTransformer(transformers=[
#         ('num', Pipeline(steps=[
#             ('imputer', SimpleImputer(strategy='median')),
#             ('scaler', StandardScaler())
#         ]), final_numeric),

#         ('cat', Pipeline(steps=[
#             ('imputer', SimpleImputer(strategy='constant', fill_value='Inconnu')),
#             ('onehot', OneHotEncoder(handle_unknown='ignore', sparse_output=False))
#         ]), final_categorical)
#     ])

#     model_pipeline = Pipeline(steps=[
#         ('preprocessor', preprocessor),
#         ('classifier', RandomForestClassifier(**model_params))
#     ])
#     return X, y, model_pipeline



def clean_data(df):
    print("🧹 Nettoyage par exclusion...")
    
    # 1. Suppression explicite de la Blacklist
    # errors='ignore' permet de ne pas planter si une colonne n'existe pas
    df = df.drop(columns=COLS_TO_DROP, errors='ignore')

    # 2. Suppression des colonnes trop vides (votre règle des 90%)
    seuil = int(len(df) * 0.9)
    df = df.dropna(axis=1, thresh=seuil)
    
    # 3. Suppression des colonnes avec trop de valeurs uniques (IDs cachés)
    # Si une colonne texte a autant de valeurs uniques que de lignes, c'est un ID !
    for col in df.select_dtypes(include=['object']).columns:
        if df[col].nunique() > len(df) * 0.95:
            print(f"   🗑️ Suppression de '{col}' (ressemble à un ID)")
            df = df.drop(columns=[col])

    # 4. Nettoyage de la cible
    if 'etiquette_dpe' in df.columns:
        df = df.dropna(subset=['etiquette_dpe'])
        df = df[df['etiquette_dpe'].isin(['A', 'B', 'C', 'D', 'E', 'F', 'G'])]

    # ---------------------------------------------------------
    
    # existing_cols = [c for c in COLS_TO_KEEP if c in df.columns]
    # df = df[existing_cols].copy()

    

    # # 2. Conversion en nombres
    # for col in NUMERIC_COLS:
    #     if col in df.columns:
    #         df[col] = pd.to_numeric(df[col], errors='coerce')

    # # 3. FILTRES PHYSIQUES
    # # On ne garde que des valeurs réalistes pour éviter que le StandardScaler ne plante sur des "999999"

    # if 'annee_construction' in df.columns:
    #     # Année valide uniquement
    #     df = df[(df['annee_construction'] > 1600) & (df['annee_construction'] <= 2025)]

    # if 'surface_habitable_logement' in df.columns:
    #     # Surface entre 9m² et 1000m²
    #     df = df[(df['surface_habitable_logement'] > 9) & (df['surface_habitable_logement'] < 1000)]

    # if 'hauteur_sous_plafond' in df.columns:
    #     # Hauteur standard (évite les erreurs type "250 mètres")
    #     df = df[(df['hauteur_sous_plafond'] > 1.8) & (df['hauteur_sous_plafond'] < 6.0)]
    return df

    


def train_model(df,model_params, model_filename = MODEL_FILENAME):
    print(f"✅ Données propres pour entraînement : {df.shape}")
    
    X, y, model_pipeline = pipeline_ia(df, model_params)
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    print("\n🚀 Entraînement...")
    start = time.time()
    model_pipeline.fit(X_train, y_train)
    print(f"⏱️ Terminé en {time.time() - start:.2f} s")

    score = model_pipeline.score(X_test, y_test)
    print(f"🎯 PRÉCISION : {score*100:.2f}%")

    joblib.dump(model_pipeline, model_filename)
    print(f"💾 Modèle sauvegardé : {model_filename}")
    
def extract_options(df, options_filename):
    """
    Extrait les valeurs uniques pour les menus déroulants.
    Ne garde que les colonnes catégorielles avec peu de choix (< 50).
    """
    print("\n📋 Extraction des options pour le Frontend...")
    
    options = {}
    
    # On parcourt les colonnes demandées (OPTIONS)
    for op in OPTIONS:
        # 1. Vérif d'existence
        if op not in df.columns:
            continue
            
        # 2. Vérif Blacklist (Est-ce que c'est une colonne interdite ?)
        if op in COLS_NO_OPTION:
            continue

        # 3. Vérif Cardinalité (Est-ce qu'il y a trop de choix ?)
        valeurs_uniques = sorted(df[op].dropna().astype(str).unique().tolist())
        nb_valeurs = len(valeurs_uniques)

        if nb_valeurs > 50:
            print(f"   ⚠️ Ignoré : '{op}' a trop de valeurs ({nb_valeurs}) pour un menu déroulant.")
            continue
        
        # Si tout est bon, on ajoute
        options[op] = valeurs_uniques

    # Affichage propre
    for key, vals in options.items():
        print(f" - ✅ {key}: {len(vals)} choix")

    # Sauvegarde
    with open(options_filename, "w", encoding="utf-8") as f:
        json.dump(options, f, ensure_ascii=False, indent=2)

    print(f"💾 Fichier '{options_filename}' généré avec succès.")
    return options

def save_model_metadata(df, filename="model_metadata.json"):
    """
    Sauvegarde la structure exacte des données attendues par le modèle.
    Génère aussi un exemple de JSON valide pour tester l'API.
    """
    print(f"📝 Génération des métadonnées du modèle vers '{filename}'...")

    # On exclut la cible (le DPE) car l'API ne la reçoit pas en entrée, elle la devine !
    features = df.drop(columns=['etiquette_dpe'], errors='ignore')

    metadata = {
        "numeric_features": [],
        "categorical_features": [],
        "example_input": {}
    }

    for col in features.columns:
        # 1. Détection du type
        dtype = features[col].dtype
        
        # Si c'est un nombre
        if np.issubdtype(dtype, np.number):
            metadata["numeric_features"].append(col)
            # Pour l'exemple, on prend la médiane (valeur sûre)
            example_val = float(features[col].median())
            # Gestion des NaN si médiane impossible
            if np.isnan(example_val): example_val = 0.0
            
            metadata["example_input"][col] = example_val

        # Si c'est du texte
        else:
            metadata["categorical_features"].append(col)
            # Pour l'exemple, on prend la valeur la plus fréquente (Mode)
            try:
                example_val = features[col].mode()[0]
            except:
                example_val = "Inconnu"
            
            metadata["example_input"][col] = example_val

    # Sauvegarde en JSON
    with open(filename, "w", encoding="utf-8") as f:
        json.dump(metadata, f, ensure_ascii=False, indent=4)

    print(f"✅ Métadonnées sauvegardées. ({len(features.columns)} colonnes attendues)")
    return metadata