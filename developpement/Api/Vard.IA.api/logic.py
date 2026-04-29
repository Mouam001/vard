import pandas as pd
import numpy as np

# --- BAREMES PHYSIQUES ---
SCORES_VITRAGE = {
    'simple_vitrage': 1, 'survitrage': 1.5,
    'double_vitrage_ancien': 2, 'double_vitrage_standard': 3,
    'double_vitrage_recent': 3.5, 'triple_vitrage': 4
}
SCORES_MURS = {
    'non_isole': 1, 'brique_creuse_non_isole': 1.5,
    'isolation_interieure_ancienne': 2, 'isolation_interieure_standard': 3,
    'isolation_exterieure': 4
}
REVERSE_MAP = {1: 'insuffisante', 2: 'moyenne', 3: 'bonne', 4: 'très bonne'}

# --- MAPPING UTILISATEUR -> DATASET ADEME ---
MAP_VENTILATION = {
    "Naturelle": "Ventilation naturelle",
    "VMC Simple": "VMC Auto Réglable",
    "VMC Hygro": "VMC Hygro Réglable",
    "Double Flux": "VMC Double Flux"
}

def kwh_to_letter(kwh):
    if kwh <= 70: return 'A'
    elif kwh <= 110: return 'B'
    elif kwh <= 180: return 'C'
    elif kwh <= 250: return 'D'
    elif kwh <= 330: return 'E'
    elif kwh <= 420: return 'F'
    else: return 'G'

# --- FONCTION 1 : AUTO-FILL (Deviner les trous) ---
def combler_les_trous(donnees):
    annee = donnees.get('annee_construction', 1970)
    
    # Standards historiques
    if annee < 1975:
        iso = 'insuffisante'; vmc_def = 'Ventilation naturelle'
    elif annee < 2000:
        iso = 'moyenne'; vmc_def = 'VMC Auto Réglable'
    else:
        iso = 'très bonne'; vmc_def = 'VMC Hygro Réglable'

    defaults = {
        'qualite_isolation_murs': iso, 
        'qualite_isolation_plancher_bas': iso,
        'qualite_isolation_plancher_haut_comble_amenage': iso, 
        'qualite_isolation_enveloppe': iso,
        'qualite_isolation_menuiseries': iso, 
        'type_ventilation': vmc_def,
        'type_installation_chauffage': 'individuel',
        'type_generateur_chauffage_principal': 'chaudiere standard'
    }

    # On ne remplit QUE si la valeur est None ou vide
    for k, v in defaults.items():
        if donnees.get(k) in [None, '', 'Je ne sais pas']:
            donnees[k] = v
            
    # Cas spécial ECS : si vide, on prend l'énergie de chauffage
    if donnees.get('type_energie_principale_ecs') in [None, '']:
        donnees['type_energie_principale_ecs'] = donnees.get('type_energie_principale_chauffage', 'Électricité')

    return donnees

# --- FONCTION 2 : AGRÉGATION ---
def transformer_input_en_dataframe(data_input):
    infos = data_input.infos_generales
    pieces = data_input.pieces
    equips = data_input.equipements # Peut être None

    surface_totale = 0
    score_murs_total = 0
    score_fen_total = 0
    compteur_chauffage = {}

    # 1. Analyse Pièce par Pièce
    for p in pieces:
        surf = p.surface
        surface_totale += surf
        
        # Murs
        type_mur = p.murs.type if p.murs else 'non_isole'
        s_mur = SCORES_MURS.get(type_mur, 1)
        score_murs_total += s_mur * surf
        
        # Fenêtres
        if not p.fenetres:
            score_fen_total += 2 * surf 
        else:
            local_score = 0
            qty = 0
            for f in p.fenetres:
                s = SCORES_VITRAGE.get(f.type, 1)
                local_score += s * f.quantite
                qty += f.quantite
            avg = local_score / qty if qty > 0 else 1
            score_fen_total += avg * surf
            
        # Chauffage (Energie)
        energie = p.chauffage.energie if p.chauffage else 'Électricité'
        compteur_chauffage[energie] = compteur_chauffage.get(energie, 0) + surf

    # 2. Moyennes Pondérées
    if surface_totale > 0:
        moy_mur = round(score_murs_total / surface_totale)
        moy_fen = round(score_fen_total / surface_totale)
    else:
        moy_mur = 2; moy_fen = 2

    # Energie Chauffage Principale
    energie_principale = max(compteur_chauffage, key=compteur_chauffage.get) if compteur_chauffage else 'Électricité'

    # 3. Traitement des Équipements Globaux
    ventilation = None
    ecs_energie = None
    pv_presence = '0'
    clim_confort = 'non pertinent' 

    if equips:
        # Ventilation (Mapping)
        if equips.type_ventilation:
            ventilation = MAP_VENTILATION.get(equips.type_ventilation, "VMC Auto Réglable")
        
        # Eau Chaude
        if equips.energie_ecs:
            ecs_energie = equips.energie_ecs
            
        # Solaire (Bool -> String)
        if equips.panneaux_solaires:
            pv_presence = '1' 
            
        # Clim
        if equips.climatisation:
            clim_confort = 'mauvais'

    # 4. Construction du Dictionnaire Brut
    maison = {
        # Calculé
        'surface_habitable_logement': surface_totale,
        'qualite_isolation_murs': REVERSE_MAP.get(moy_mur, 'moyenne'),
        'qualite_isolation_menuiseries': REVERSE_MAP.get(moy_fen, 'moyenne'),
        'type_energie_principale_chauffage': energie_principale,
        
        # Infos Générales
        'annee_construction': infos.annee,
        'code_departement_ban': str(infos.departement),
        'type_batiment': infos.type_batiment,
        'classe_altitude': infos.altitude,
        
        # Équipements Globaux
        'type_ventilation': ventilation, 
        'type_energie_principale_ecs': ecs_energie, 
        'presence_production_pv': pv_presence,
        'indicateur_confort_ete': clim_confort,

        # Valeurs techniques par défaut
        'hauteur_sous_plafond': 2.5,
        'nombre_niveau_logement': 1,
        'position_logement_dans_immeuble': 'RDC',
        'logement_traversant': 'Non',
        'zone_climatique': 'H1',
        'type_installation_chauffage': 'individuel',
        'type_generateur_chauffage_principal': 'chaudiere standard',
        'type_installation_ecs': 'individuel',
        
        # Laisser None pour auto-fill
        'qualite_isolation_plancher_bas': None,
        'qualite_isolation_plancher_haut_comble_amenage': None,
        'qualite_isolation_enveloppe': None
    }

    # 5. Remplissage intelligent
    maison = combler_les_trous(maison)
    
    # 6. DataFrame
    df = pd.DataFrame([maison])
    for col in df.select_dtypes(include=['object']).columns:
        df[col] = df[col].astype(str)
        
    # --- LA CORRECTION EST ICI ---
    # On renvoie DEUX valeurs : le DataFrame (pour XGBoost) ET le Dico (pour Gemini)
    return df, maison