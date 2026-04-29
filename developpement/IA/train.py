import sys
import os

if 'google.colab' in sys.modules:
    print("⏳ Vérification / Installation de l'environnement GPU...")
    try:
        import xgboost
    except ImportError:
        os.system('pip install xgboost')
    os.system('pip install cudf-cu12 --extra-index-url=https://pypi.nvidia.com')
    print("✅ Environnement prêt.")

import time
import json
import joblib
import gc
import glob
import numpy as np
import pandas as pd
from google.colab import drive
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler, OrdinalEncoder, LabelEncoder
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer
from sklearn.metrics import accuracy_score, mean_absolute_error, r2_score
from xgboost import XGBClassifier, XGBRegressor


BASE_DIR = "/content/drive/MyDrive/MonProjetDPE/"
DATA_FILE_NEUF = "dpe_dataset_raw_dpe02neuf_ap_2021_1262638"
DATA_FILE_EXISTANT = "dpe_dataset_raw_existant_ap_2021_13728026"
VERSION = "V0.0.1"
POURCENT = 1
TARGET_REGRESSION = 'conso_5_usages_par_m2_ep'
TARGET_CLASSIFICATION = 'etiquette_dpe'
LABEL_ENCODER = f"results/models/label_encoder_{VERSION}.joblib"
MODEL_CLASSIFIER = f"results/models/model_CLASSIFIER_{VERSION}.joblib"
MODEL_REGRESSOR = f"results/models/model_REGRESSOR_{VERSION}.joblib"
OPTIONS = f"results/options_{VERSION}.json"
CACHE = False

PARAMS = {
  'n_estimators': 3000,       # Assez pour bien apprendre
  'learning_rate': 0.02,      # Assez lent pour être précis
  'max_depth': 8,             # 10 est souvent trop risqué, 8 est un bon compromis

  # --- Nouveaux paramètres de sécurité ---
  'min_child_weight': 5,      # Ignore les anomalies statistiques (très important pour l'ADEME)
  'gamma': 0.1,               # Réduit le sur-apprentissage

  # --- Paramètres standards ---
  'subsample': 0.8,
  'colsample_bytree': 0.8,
  'device': "cuda",
  'tree_method': "hist",
  'random_state': 42
}

PARAMS = {
  'n_estimators': 20,       # Assez pour bien apprendre
  'learning_rate': 0.02,      # Assez lent pour être précis
  'max_depth': 8,             # 10 est souvent trop risqué, 8 est un bon compromis

  # --- Nouveaux paramètres de sécurité ---
  'min_child_weight': 5,      # Ignore les anomalies statistiques (très important pour l'ADEME)
  'gamma': 0.1,               # Réduit le sur-apprentissage

  # --- Paramètres standards ---
  'subsample': 0.8,
  'colsample_bytree': 0.8,
  'device': "cuda",
  'tree_method': "hist",
  'random_state': 42
}

FEATURES_DPE = [
    # --- Indispensables ---
    'surface_habitable_logement',
    'type_batiment',
    'code_departement_ban',
    'annee_construction',

    # --- Enveloppe & Geo ---
    'hauteur_sous_plafond',
    'nombre_niveau_logement',
    'position_logement_dans_immeuble',
    'classe_altitude',
    'zone_climatique',

    # --- Isolation ---
    'qualite_isolation_murs',
    'qualite_isolation_plancher_bas',
    'qualite_isolation_plancher_haut_comble_amenage',
    'qualite_isolation_menuiseries',
    'qualite_isolation_enveloppe',

    # --- Systèmes ---
    'type_installation_chauffage',
    'type_energie_principale_chauffage',
    'type_generateur_chauffage_principal',
    'type_installation_ecs',
    'type_energie_principale_ecs',
    'type_ventilation'
]
FEATURES_DPE = [
    # Identité
    'surface_habitable_logement',
    'hauteur_sous_plafond',
    'type_batiment',
    'nombre_niveau_logement',
    'position_logement_dans_immeuble',
    'logement_traversant',

    # Isolation
    'qualite_isolation_murs',
    'qualite_isolation_plancher_bas',
    'qualite_isolation_plancher_haut_comble_amenage',
    'qualite_isolation_menuiseries',
    'qualite_isolation_enveloppe',

    # Localisation
    'code_departement_ban',
    'classe_altitude',
    'zone_climatique',

    # Systèmes
    'type_installation_chauffage',
    'type_energie_principale_chauffage',
    'type_generateur_chauffage_principal',
    'type_installation_ecs',
    'type_energie_principale_ecs',
    'type_ventilation',

    # Bonus
    'presence_production_pv',
    'indicateur_confort_ete'
]


def setup_environment():
    drive.mount('/content/drive')
    os.makedirs(BASE_DIR, exist_ok=True)
    os.chdir(BASE_DIR)
    os.makedirs("results/models", exist_ok=True)
    os.makedirs("datasets", exist_ok=True)

    if not CACHE:
      for f in glob.glob("datasets/*.parquet"):
          try: os.remove(f)
          except: pass

def kwh_to_letter(kwh):
    if kwh <= 70: return 'A'
    elif kwh <= 110: return 'B'
    elif kwh <= 180: return 'C'
    elif kwh <= 250: return 'D'
    elif kwh <= 330: return 'E'
    elif kwh <= 420: return 'F'
    else: return 'G'

def save_metadata(df, filename):
    options = {}
    for col in df.columns:
        if df[col].dtype == 'object' and df[col].nunique() < 100:
            options[col] = sorted(df[col].astype(str).unique().tolist())
    with open(filename, "w", encoding="utf-8") as f:
        json.dump(options, f, ensure_ascii=False, indent=2)

def get_data_smart(filename_base, is_neuf=False):
    path_parquet = f"datasets/{filename_base}.parquet"
    path_csv = f"datasets/{filename_base}.csv"

    if os.path.exists(path_parquet):
        print(f"🚀 Chargement rapide : {filename_base}")
        return pd.read_parquet(path_parquet)

    print(f"🚜 Traitement CSV (Lent) : {filename_base}...")

    # 1. Colonnes à charger
    cols_to_load = FEATURES_DPE + [TARGET_REGRESSION, TARGET_CLASSIFICATION]

    # L'existant a l'année, le neuf non (on la créera)
    if not is_neuf:
        cols_to_load.append('annee_construction')

    if not os.path.exists(path_csv):
        print(f"❌ Fichier introuvable: {path_csv}")
        return pd.DataFrame()

    header = pd.read_csv(path_csv, nrows=0)
    actual_cols = [c for c in cols_to_load if c in header.columns]

    # 3. Force tout en String pour éviter les crashs de type
    dtype_map = {c: str for c in actual_cols}

    chunk_list = []
    try:
        with pd.read_csv(path_csv, usecols=actual_cols, chunksize=100000,
                         dtype=dtype_map, on_bad_lines='skip', low_memory=False) as reader:

            for chunk in reader:
                # A. Gestion Année
                if is_neuf:
                    chunk['annee_construction'] = 2022.0
                else:
                    chunk['annee_construction'] = pd.to_numeric(chunk['annee_construction'], errors='coerce')

                # B. Gestion Cibles
                if TARGET_REGRESSION in chunk.columns:
                    chunk[TARGET_REGRESSION] = pd.to_numeric(chunk[TARGET_REGRESSION], errors='coerce')
                    # On ne garde que si on a la conso pour le dataset global
                    chunk = chunk.dropna(subset=[TARGET_REGRESSION])

                # C. Gestion Surface
                if 'surface_habitable_logement' in chunk.columns:
                    chunk['surface_habitable_logement'] = pd.to_numeric(chunk['surface_habitable_logement'], errors='coerce')

                # D. Optimisation
                fcols = chunk.select_dtypes('float64').columns
                chunk[fcols] = chunk[fcols].astype('float32')

                chunk_list.append(chunk)

        print("🔗 Assemblage...")
        df = pd.concat(chunk_list, ignore_index=True)
        del chunk_list
        gc.collect()

        # Sauvegarde Parquet (String safe)
        for c in df.select_dtypes(include=['object']).columns:
            df[c] = df[c].astype(str)

        df.to_parquet(path_parquet)
        print(f"✅ Sauvegardé en Parquet : {df.shape}")
        return df

    except Exception as e:
        print(f"❌ Erreur critique : {e}")
        return pd.DataFrame()


def get_pipeline(X, model_type="classifier"):
    num_cols = X.select_dtypes(include=['number']).columns.tolist()
    cat_cols = X.select_dtypes(include=['object', 'category']).columns.tolist()

    preprocessor = ColumnTransformer(transformers=[
        ('num', Pipeline([
            ('imputer', SimpleImputer(strategy='median')),
            ('scaler', StandardScaler())
        ]), num_cols),
        ('cat', Pipeline([
            ('imputer', SimpleImputer(strategy='most_frequent')),
            ('ordinal', OrdinalEncoder(handle_unknown='use_encoded_value', unknown_value=-1))
        ]), cat_cols)
    ])

    

    if model_type == "classifier":
        model = XGBClassifier(
            objective="multi:softmax",
            num_class=7,
            **PARAMS
        )
    else:
        model = XGBRegressor(
            objective="reg:squarederror",
            **PARAMS
        )

    return Pipeline([('preprocessor', preprocessor), ('model', model)])


def train_classification(df, features_cols):
    print("\n🔵 --- CLASSIFICATION (A, B, C...) ---")

    # Filtre Lettres Valides
    df_c = df[df[TARGET_CLASSIFICATION].isin(['A','B','C','D','E','F','G'])].copy()

    X = df_c[features_cols].copy()
    y = df_c[TARGET_CLASSIFICATION]

    # 🛡️ Patch Anti-Crash Mixed Types (Force Texte)
    for col in X.select_dtypes(include=['object']).columns:
        X[col] = X[col].astype(str)

    # Encodage Cible (A->0, B->1)
    le = LabelEncoder()
    y_enc = le.fit_transform(y)
    joblib.dump(le, LABEL_ENCODER)

    # Split
    X_train, X_test, y_train, y_test = train_test_split(X, y_enc, test_size=0.2, random_state=42)

    # Train
    print("🔥 Entraînement GPU...")
    start = time.time()
    pipeline = get_pipeline(X, "classifier")
    pipeline.fit(X_train, y_train)
    print(f"✅ Terminé en {time.time() - start:.1f}s")

    # Score
    acc = pipeline.score(X_test, y_test)
    print(f"🎯 Précision (Accuracy) : {acc*100:.2f}%")

    joblib.dump(pipeline, MODEL_CLASSIFIER)


def train_regression(df, features_cols):
    print("\n🟢 --- RÉGRESSION (kWh/m²) ---")

    # Filtre Valeurs Physiques Cohérentes
    df_r = df[(df[TARGET_REGRESSION] > 10) & (df[TARGET_REGRESSION] < 900)].copy()

    X = df_r[features_cols].copy()
    y = df_r[TARGET_REGRESSION]

    for col in X.select_dtypes(include=['object']).columns:
        X[col] = X[col].astype(str)

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    # Train
    print("🔥 Entraînement GPU...")
    start = time.time()
    pipeline = get_pipeline(X, "regressor")
    pipeline.fit(X_train, y_train)
    print(f"✅ Terminé en {time.time() - start:.1f}s")

    # Eval
    y_pred = pipeline.predict(X_test)
    mae = mean_absolute_error(y_test, y_pred)
    r2 = r2_score(y_test, y_pred)
    print(f"📏 MAE : {mae:.2f} kWh/m²/an | R2 : {r2:.4f}")

    # Test Visuel
    print("🔍 Vérification :")
    for i in range(3):
        reel = y_test.iloc[i]
        pred = y_pred[i]
        print(f"   Réel {reel:.0f} ({kwh_to_letter(reel)}) -> Pred {pred:.0f} ({kwh_to_letter(pred)})")

    joblib.dump(pipeline, MODEL_REGRESSOR)

# ==============================================================================
# 8. MAIN
# ==============================================================================
def main():
    setup_environment()

    # 1. Chargement (Neuf + Existant)
    print("\n📥 Chargement des données...")
    df_neuf = get_data_smart(DATA_FILE_NEUF, is_neuf=True)
    df_exist = get_data_smart(DATA_FILE_EXISTANT, is_neuf=False)

    df = pd.concat([df_neuf, df_exist], ignore_index=True)

    # 2. Nettoyage global
    print(f"📊 Total chargé : {len(df)} lignes")
    df = df.dropna(subset=[TARGET_REGRESSION])

    if POURCENT < 1.0:
        df = df.sample(frac=POURCENT, random_state=42)
        print(f"✂️ Echantillon : {len(df)} lignes")

    # 3. Définition features finales (incluant l'année maintenant)
    FULL_FEATURES = FEATURES_DPE + ['annee_construction']

    # Sauvegarde métadonnées pour l'API
    save_metadata(df[FULL_FEATURES], OPTIONS)

    # 4. Lancements
    train_classification(df, FULL_FEATURES)
    train_regression(df, FULL_FEATURES)

    print("\n🎉 TERMINÉ ! Fichiers .joblib disponibles dans results/models/")

if __name__ == "__main__":
    main()