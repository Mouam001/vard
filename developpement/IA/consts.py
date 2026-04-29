# Le fichier où on stocke les données
MODEL_FILENAME = 'dpe_model_final.joblib'


# --- Paramètres de Téléchargement ---
TOTAL_LINES_WANTED = 13654033
TOTAL_LINES_WANTED = 13000000


BATCH_SIZE = 10000

DATA_FILENAME = f"dpe_dataset_raw_existant_ap_2021_{TOTAL_LINES_WANTED}_size_{BATCH_SIZE}.csv"
# --- Définition des Colonnes ---
COLS_TO_KEEP = [
    'etiquette_dpe', 'annee_construction', 'surface_habitable_logement',
    'hauteur_sous_plafond', 'type_batiment', 'type_energie_principale_chauffage',
    'qualite_isolation_murs', 'qualite_isolation_menuiseries'
]

COLS_TO_DROP = [
    # --- 1. LES RÉPONSES (Si on garde ça, l'IA triche) ---
    'conso_5_usages_ep', 'conso_5_usages_par_m2_ep', # C'est littéralement le score DPE chiffré
    'conso_5_usages_ef', 'conso_5_usages_ef_energie_n1', 'conso_5_usages_par_m2_ef',
    'etiquette_ges', 'emission_ges_5_usages', 'emission_ges_5_usages_par_m2', # Si on connait le GES, on devine le DPE
    'ubat_w_par_m2_k', # C'est le score d'isolation global calculé (trop facile pour l'IA)
    
    # Détails de consommation/émission (Fuite de données)
    'conso_chauffage_ep', 'conso_chauffage_ef', 'conso_chauffage_ef_energie_n1',
    'conso_ecs_ep', 'conso_ecs_ef', 'conso_ecs_ef_energie_n1',
    'conso_eclairage_ep', 'conso_eclairage_ef',
    'conso_refroidissement_ep', 'conso_refroidissement_ef',
    'conso_auxiliaires_ep', 'conso_auxiliaires_ef',
    'emission_ges_chauffage', 'emission_ges_chauffage_energie_n1',
    'emission_ges_ecs', 'emission_ges_ecs_energie_n1',
    'emission_ges_eclairage', 'emission_ges_refroidissement', 'emission_ges_auxiliaires',
    'emission_ges_5_usages_energie_n1',
    
    # Coûts (Directement liés à la consommation)
    'cout_total_5_usages', 'cout_total_5_usages_energie_n1',
    'cout_chauffage', 'cout_chauffage_energie_n1',
    'cout_ecs', 'cout_ecs_energie_n1',
    'cout_eclairage', 'cout_refroidissement', 'cout_auxiliaires',

    # --- 2. ADMINISTRATIF & DATES (Bruit) ---
    'date_etablissement_dpe', 'date_reception_dpe', 
    'date_fin_validite_dpe', 'date_derniere_modification_dpe',
    'version_dpe', 'modele_dpe', 'methode_application_dpe',
    'statut_geocodage', 'score_ban', 'date_visite_diagnostiqueur',
    
    # --- 3. IDENTIFIANTS & LOCALISATION TROP PRÉCISE ---
    'identifiant_ban', '_geopoint', '_i', '_rand',
    'adresse_ban', 'adresse_brut', 
    'nom_commune_ban', 'nom_commune_brut', # Trop de villes différentes -> risque de crash RAM
    'code_postal_ban', 'code_postal_brut', 'code_insee_ban', # On garde juste le département
    'coordonnee_cartographique_x_ban', 'coordonnee_cartographique_y_ban'
]

# Note : On garde 'code_departement_ban' qui n'est pas dans cette liste, car le climat local est important.
COLS_NO_OPTION = ['date_visite_diagnostiqueur']

OPTIONS = [
    'etiquette_dpe', 'annee_construction', 'surface_habitable_logement',
    'hauteur_sous_plafond', 'type_batiment', 'type_energie_principale_chauffage',
    'qualite_isolation_murs', 'qualite_isolation_menuiseries'
]

# --- Typage ---
NUMERIC_COLS = ['annee_construction', 'surface_habitable_logement', 'hauteur_sous_plafond']
CATEGORICAL_COLS = [c for c in COLS_TO_KEEP if c not in NUMERIC_COLS and c != 'etiquette_dpe']

fields = ",".join(COLS_TO_KEEP)

ADEME_API_KEY_LABEL = "ADEME_API_KEY"
URL = f"https://data.ademe.fr/data-fair/api/v1/datasets/dpe03existant/lines?size={BATCH_SIZE}"

