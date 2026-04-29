import requests
import pandas as pd
import joblib
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer

# ==========================================
# 1. RÉCUPÉRATION DES DONNÉES (Batch plus gros)
# ==========================================
def get_data(start=0, batch_size=10000):
    print(f"📡 Téléchargement de {batch_size} lignes depuis l'ADEME...")
    # On filtre pour ne garder que les DPE Vente/Location valides
    url = f"https://data.ademe.fr/data-fair/api/v1/datasets/dpe-france/lines?size={batch_size}&from={start}"
    
    r = requests.get(url)
    if r.status_code == 200:
        return pd.DataFrame(r.json()['results'])
    else:
        print("Erreur API")
        return pd.DataFrame()

df = get_data(20000) # On prend 20 000 lignes pour avoir un modèle correct

# ==========================================
# 2. NETTOYAGE
# ==========================================
print("🧹 Nettoyage des données...")
# On enlève les lignes où la classe ou l'année est vide
df = df.dropna(subset=['classe_consommation_energie', 'annee_construction'])

# On enlève les DPE vierges ou bizarres (N, V, I...) pour ne garder que A, B, C, D, E, F, G
valid_classes = ['A', 'B', 'C', 'D', 'E', 'F', 'G']
df = df[df['classe_consommation_energie'].isin(valid_classes)]

# Conversion des types si nécessaire
df['annee_construction'] = pd.to_numeric(df['annee_construction'], errors='coerce')
df['surface_thermique_lot'] = pd.to_numeric(df['surface_thermique_lot'], errors='coerce')

# ==========================================
# 3. PRÉPARATION DU PIPELINE IA
# ==========================================
X = df[['annee_construction', 'surface_thermique_lot', 'tr002_type_batiment_description', 'tv016_departement_code']]
y = df['classe_consommation_energie']

# Traitement des chiffres (Année, Surface)
numeric_features = ['annee_construction', 'surface_thermique_lot']
numeric_transformer = Pipeline(steps=[
    ('imputer', SimpleImputer(strategy='median')), # Si vide, on met la médiane
    ('scaler', StandardScaler())                   # Mise à l'échelle
])

# Traitement du texte (Type Batiment, Département)
categorical_features = ['tr002_type_batiment_description', 'tv016_departement_code']
categorical_transformer = Pipeline(steps=[
    ('imputer', SimpleImputer(strategy='constant', fill_value='missing')),
    ('onehot', OneHotEncoder(handle_unknown='ignore')) # Transforme "74" en code binaire
])

preprocessor = ColumnTransformer(
    transformers=[
        ('num', numeric_transformer, numeric_features),
        ('cat', categorical_transformer, categorical_features)
    ])

# Le Modèle (Forêt Aléatoire)
model = Pipeline(steps=[
    ('preprocessor', preprocessor),
    ('classifier', RandomForestClassifier(n_estimators=100, n_jobs=-1, random_state=42))
])

# ==========================================
# 4. ENTRAÎNEMENT & SAUVEGARDE
# ==========================================
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

print("🧠 Entraînement du modèle en cours (ça peut prendre quelques secondes)...")
model.fit(X_train, y_train)

score = model.score(X_test, y_test)
print(f"✅ Modèle entraîné ! Précision globale : {score*100:.1f}%")
print("(Note : Sans le mode de chauffage, la précision plafonne souvent vers 60-70%, c'est normal pour ce prototype)")

# Sauvegarde
joblib.dump(model, 'model_dpe.joblib')
print("💾 Modèle sauvegardé sous 'model_dpe.joblib'")

# ==========================================
# 5. TEST RAPIDE
# ==========================================
print("\n--- TEST DE PRÉDICTION ---")
test_input = pd.DataFrame({
    'annee_construction': [1970],
    'surface_thermique_lot': [100],
    'tr002_type_batiment_description': ['Maison Individuelle'],
    'tv016_departement_code': ['75'] # Paris
})
pred = model.predict(test_input)
print(f"Maison 1970 à Paris (100m2) -> Estimation : {pred[0]}")