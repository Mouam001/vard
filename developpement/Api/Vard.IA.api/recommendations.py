# recommendations.py

def generer_conseils(maison_dict):
    """
    Analyse les caractéristiques de la maison et génère des travaux prioritaires.
    maison_dict : Le dictionnaire complet (après auto-fill et agrégation).
    """
    travaux = []

    # --- 1. ISOLATION TOITURE (Priorité Absolue : 30% des pertes) ---
    # Si l'isolation est insuffisante ou moyenne
    if maison_dict.get('qualite_isolation_plancher_haut_comble_amenage') in ['insuffisante', 'moyenne', 'mauvaise']:
        travaux.append({
            "priorite": 1,
            "titre": "Isolation de la Toiture / Combles",
            "pourquoi": "La toiture représente jusqu'à 30% des pertes de chaleur. C'est actuellement votre point faible.",
            "action": "Isoler les combles perdus (soufflage 30cm) ou les rampants de toiture (laine minérale/bois).",
            "gain_estime": "Gain très fort (Baisse de 20 à 30% de la facture)."
        })

    # --- 2. ISOLATION DES MURS (Priorité 2 : 25% des pertes) ---
    if maison_dict.get('qualite_isolation_murs') in ['insuffisante', 'moyenne']:
        travaux.append({
            "priorite": 2,
            "titre": "Isolation des Murs",
            "pourquoi": "Vos murs actuels laissent passer le froid (sensation de paroi froide).",
            "action": "Isolation par l'extérieur (ITE) idéale pour ne pas perdre de surface, ou par l'intérieur (ITI).",
            "gain_estime": "Gain fort (Baisse de 20 à 25% de la facture) + Confort immédiat."
        })

    # --- 3. MENUISERIES (Priorité 3 : 10-15% des pertes) ---
    if maison_dict.get('qualite_isolation_menuiseries') in ['insuffisante', 'mauvaise']:
        travaux.append({
            "priorite": 3,
            "titre": "Remplacement des Fenêtres",
            "pourquoi": "Présence détectée de simple vitrage ou de vieux double vitrage peu étanche.",
            "action": "Poser du double vitrage à isolation renforcée (VIR) ou triple vitrage au Nord.",
            "gain_estime": "Gain modéré, mais suppression des courants d'air et du bruit."
        })

    # --- 4. VENTILATION (Indispensable si on isole) ---
    ventilation_actuelle = maison_dict.get('type_ventilation', '')
    if 'naturelle' in ventilation_actuelle.lower() or 'simple' in ventilation_actuelle.lower():
        travaux.append({
            "priorite": 4,
            "titre": "Installation d'une VMC Hygroréglable",
            "pourquoi": "La ventilation actuelle évacue trop de chaleur (Simple flux) ou pas assez d'humidité (Naturelle).",
            "action": "Installer une VMC Hygro B (qui s'ouvre seulement quand c'est humide) ou Double Flux.",
            "gain_estime": "Évite les moisissures et réduit les pertes de chauffage de 10%."
        })

    # --- 5. CHAUFFAGE (Le moteur) ---
    energie = maison_dict.get('type_energie_principale_chauffage', '')
    generateur = maison_dict.get('type_generateur_chauffage_principal', '')
    
    # Si chauffage Fioul, Charbon ou Electrique "Grille pain" (via l'analyse indirecte)
    est_electrique = 'Électricité' in energie
    est_fossile = 'Fioul' in energie or 'Charbon' in energie or ('Gaz' in energie and 'standard' in generateur)

    if est_fossile:
        travaux.append({
            "priorite": 5,
            "titre": "Remplacement de la Chaudière Fossile",
            "pourquoi": f"Le chauffage actuel ({energie}) émet beaucoup de CO2 et devient cher.",
            "action": "Installer une Pompe à Chaleur (PAC) Air/Eau ou une Chaudière Biomasse (Granulés).",
            "gain_estime": "Division par 3 de la facture et amélioration radicale de la lettre DPE (A ou B)."
        })
    elif est_electrique and maison_dict.get('qualite_isolation_murs') != 'très bonne':
        # On ne conseille de changer l'élec que si l'isolation est déjà corrigée, sinon la PAC va ramer
        travaux.append({
            "priorite": 5,
            "titre": "Installation d'une Pompe à Chaleur",
            "pourquoi": "Le chauffage électrique par effet joule consomme beaucoup d'énergie primaire (pénalisant pour le DPE).",
            "action": "Installer une Pompe à Chaleur Air/Air (Clim réversible performante).",
            "gain_estime": "Division par 2 ou 3 de la consommation électrique."
        })

    # --- 6. SOLAIRE (Bonus) ---
    # Si on est déjà pas mal (pas de travaux urgents murs/toit) ou si on veut viser le A
    if len(travaux) < 2 and maison_dict.get('presence_production_pv') != '1':
        travaux.append({
            "priorite": 6,
            "titre": "Panneaux Solaires Photovoltaïques",
            "pourquoi": "Votre toiture est un gisement d'énergie inexploité.",
            "action": "Installer 3kWc ou 6kWc en autoconsommation.",
            "gain_estime": "Réduit la facture d'électricité et améliore le DPE (énergie positive)."
        })

    return travaux