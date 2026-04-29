from pydantic import BaseModel
from typing import List, Optional

# --- Détails techniques Pièces ---
class MurDetail(BaseModel):
    type: str = "non_isole" 

class FenetreDetail(BaseModel):
    type: str = "simple_vitrage"
    quantite: int = 1

class ChauffageDetail(BaseModel):
    energie: str = "Électricité"

class PieceInput(BaseModel):
    nom: str
    surface: float
    murs: Optional[MurDetail] = None
    fenetres: List[FenetreDetail] = []
    chauffage: Optional[ChauffageDetail] = None

# --- Infos Générales ---
class InfoGeneraleInput(BaseModel):
    annee: int
    departement: str
    type_batiment: str = "Maison"
    altitude: str = "inf 400m"

# --- NOUVEAU : Équipements Globaux ---
class EquipementInput(BaseModel):
    type_ventilation: Optional[str] = None  # ex: "VMC Simple Flux"
    energie_ecs: Optional[str] = None       # ex: "Électrique" (Eau Chaude)
    panneaux_solaires: bool = False
    climatisation: bool = False

# --- L'OBJET GLOBAL ---
class BatimentInput(BaseModel):
    infos_generales: InfoGeneraleInput
    equipements: Optional[EquipementInput] = None # Optionnel (auto-fill si vide)
    pieces: List[PieceInput]