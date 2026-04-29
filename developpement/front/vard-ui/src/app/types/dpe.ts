// Types pour la prédiction DPE

export type TypeBatiment = "Maison" | "Appartement";
export type TypeAltitude = "inf 400m" | "400-800m" | "sup 800m";
export type TypeMur = "non_isole" | "isole_interieur" | "isole_exterieur";
export type TypeEnergie = "Électricité" | "Gaz" | "Fioul" | "Bois" | "Pompe à chaleur";

export interface InfosGenerales {
  annee: number;
  departement: string;
  type_batiment: TypeBatiment;
  altitude: TypeAltitude;
}

export interface Equipements {
  type_ventilation: string;
  energie_ecs: string;
  panneaux_solaires: boolean;
  climatisation: boolean;
}

export interface Fenetre {
  type: string;
  surface: number;
}

export interface Murs {
  type: TypeMur;
}

export interface Chauffage {
  energie: TypeEnergie;
}

export interface Piece {
  nom: string;
  surface: number;
  murs: Murs;
  fenetres: Fenetre[];
  chauffage: Chauffage;
}

export interface DPERequest {
  infos_generales: InfosGenerales;
  equipements: Equipements;
  pieces: Piece[];
}

export interface SyntheseBatiment {
  surface: number;
  annee: number;
  energie_chauffage: string;
  isolation_murs_retenue: string;
}

export interface ResultatsDPE {
  classe_energetique: string;
  consommation_estimee: number;
  unite: string;
  coherence_check: string;
}

export interface Recommendation {
  titre: string;
  description: string;
  cout_estime: string;
  impact_energetique: string;
}

export interface DPEResult {
  status: string;
  synthese_batiment: SyntheseBatiment;
  resultats_dpe: ResultatsDPE;
  recommandations?: Recommendation[];
}
