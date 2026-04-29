// Données fictives pour la démo - Mode local sans backend
// 
// Ce fichier contient les données mockées utilisées dans l'application en mode démo.
// Toutes les données sont stockées localement et cohérentes entre :
// - Le tableau de bord (DashboardPage)
// - L'historique des diagnostics (HistoryPage)
// - Les statistiques globales
//
// Pour activer le backend complet, il faudra réactiver les appels API dans :
// - DiagnosticPageModern.tsx (saveDPEToBackend)
// - HistoryPage.tsx (fetch des diagnostics)

export interface MockDiagnostic {
  id: string;
  createdAt: string;
  buildingInfo: {
    type: string;
    address: string;
    city: string;
    departement: string;
    surface: number;
  };
  dpeResult: {
    resultats_dpe: {
      classe_energetique: string;
      consommation_estimee: number;
    };
    synthese_batiment: {
      surface: number;
    };
  };
}

// Données cohérentes utilisées partout dans l'application
export const mockDiagnostics: MockDiagnostic[] = [
  {
    id: "diag-001",
    createdAt: "2026-02-15T10:30:00Z",
    buildingInfo: {
      type: "Maison",
      address: "15 Rue de la République",
      city: "Paris",
      departement: "75001",
      surface: 120,
    },
    dpeResult: {
      resultats_dpe: {
        classe_energetique: "C",
        consommation_estimee: 185,
      },
      synthese_batiment: {
        surface: 120,
      },
    },
  },
  {
    id: "diag-002",
    createdAt: "2026-02-10T14:20:00Z",
    buildingInfo: {
      type: "Appartement",
      address: "8 Avenue des Champs",
      city: "Lyon",
      departement: "69002",
      surface: 75,
    },
    dpeResult: {
      resultats_dpe: {
        classe_energetique: "B",
        consommation_estimee: 120,
      },
      synthese_batiment: {
        surface: 75,
      },
    },
  },
  {
    id: "diag-003",
    createdAt: "2026-02-05T09:15:00Z",
    buildingInfo: {
      type: "Maison",
      address: "23 Boulevard du Littoral",
      city: "Marseille",
      departement: "13008",
      surface: 150,
    },
    dpeResult: {
      resultats_dpe: {
        classe_energetique: "D",
        consommation_estimee: 220,
      },
      synthese_batiment: {
        surface: 150,
      },
    },
  },
  {
    id: "diag-004",
    createdAt: "2026-01-28T16:45:00Z",
    buildingInfo: {
      type: "Appartement",
      address: "42 Rue Victor Hugo",
      city: "Toulouse",
      departement: "31000",
      surface: 65,
    },
    dpeResult: {
      resultats_dpe: {
        classe_energetique: "A",
        consommation_estimee: 85,
      },
      synthese_batiment: {
        surface: 65,
      },
    },
  },
  {
    id: "diag-005",
    createdAt: "2026-01-20T11:30:00Z",
    buildingInfo: {
      type: "Maison",
      address: "7 Place de la Comédie",
      city: "Montpellier",
      departement: "34000",
      surface: 180,
    },
    dpeResult: {
      resultats_dpe: {
        classe_energetique: "E",
        consommation_estimee: 280,
      },
      synthese_batiment: {
        surface: 180,
      },
    },
  },
  {
    id: "diag-006",
    createdAt: "2026-01-15T13:00:00Z",
    buildingInfo: {
      type: "Appartement",
      address: "18 Quai de la Daurade",
      city: "Toulouse",
      departement: "31000",
      surface: 55,
    },
    dpeResult: {
      resultats_dpe: {
        classe_energetique: "B",
        consommation_estimee: 110,
      },
      synthese_batiment: {
        surface: 55,
      },
    },
  },
  {
    id: "diag-007",
    createdAt: "2026-01-10T10:00:00Z",
    buildingInfo: {
      type: "Maison",
      address: "25 Rue des Oliviers",
      city: "Nice",
      departement: "06000",
      surface: 140,
    },
    dpeResult: {
      resultats_dpe: {
        classe_energetique: "C",
        consommation_estimee: 175,
      },
      synthese_batiment: {
        surface: 140,
      },
    },
  },
  {
    id: "diag-008",
    createdAt: "2026-01-05T15:30:00Z",
    buildingInfo: {
      type: "Appartement",
      address: "12 Boulevard Haussmann",
      city: "Paris",
      departement: "75008",
      surface: 90,
    },
    dpeResult: {
      resultats_dpe: {
        classe_energetique: "C",
        consommation_estimee: 190,
      },
      synthese_batiment: {
        surface: 90,
      },
    },
  },
  {
    id: "diag-009",
    createdAt: "2025-12-28T09:00:00Z",
    buildingInfo: {
      type: "Maison",
      address: "30 Chemin des Vignes",
      city: "Bordeaux",
      departement: "33000",
      surface: 200,
    },
    dpeResult: {
      resultats_dpe: {
        classe_energetique: "D",
        consommation_estimee: 240,
      },
      synthese_batiment: {
        surface: 200,
      },
    },
  },
  {
    id: "diag-010",
    createdAt: "2025-12-20T14:00:00Z",
    buildingInfo: {
      type: "Appartement",
      address: "5 Rue de la Liberté",
      city: "Nantes",
      departement: "44000",
      surface: 70,
    },
    dpeResult: {
      resultats_dpe: {
        classe_energetique: "A",
        consommation_estimee: 75,
      },
      synthese_batiment: {
        surface: 70,
      },
    },
  },
  {
    id: "diag-011",
    createdAt: "2025-12-15T11:30:00Z",
    buildingInfo: {
      type: "Maison",
      address: "14 Avenue Jean Jaurès",
      city: "Strasbourg",
      departement: "67000",
      surface: 160,
    },
    dpeResult: {
      resultats_dpe: {
        classe_energetique: "F",
        consommation_estimee: 350,
      },
      synthese_batiment: {
        surface: 160,
      },
    },
  },
  {
    id: "diag-012",
    createdAt: "2025-12-10T10:15:00Z",
    buildingInfo: {
      type: "Appartement",
      address: "9 Rue Saint-Pierre",
      city: "Lille",
      departement: "59000",
      surface: 60,
    },
    dpeResult: {
      resultats_dpe: {
        classe_energetique: "B",
        consommation_estimee: 115,
      },
      synthese_batiment: {
        surface: 60,
      },
    },
  },
];

// Calculer les statistiques basées sur les données mockées
export const calculateStats = () => {
  const totalDiagnostics = mockDiagnostics.length;
  
  // Calcul de la classe moyenne
  const classValues: Record<string, number> = { A: 1, B: 2, C: 3, D: 4, E: 5, F: 6, G: 7 };
  const avgClassValue = mockDiagnostics.reduce((sum, d) => {
    return sum + (classValues[d.dpeResult.resultats_dpe.classe_energetique] || 0);
  }, 0) / totalDiagnostics;
  const avgClass = Object.entries(classValues).find(([_, v]) => v >= Math.round(avgClassValue))?.[0] || "C";
  
  // Calcul de la consommation moyenne
  const avgConsommation = Math.round(
    mockDiagnostics.reduce((sum, d) => sum + d.dpeResult.resultats_dpe.consommation_estimee, 0) / totalDiagnostics
  );
  
  // Diagnostics ce mois (février 2026)
  const thisMonth = mockDiagnostics.filter(d => {
    const date = new Date(d.createdAt);
    return date.getMonth() === 1 && date.getFullYear() === 2026; // Février = 1
  }).length;
  
  return {
    totalDiagnostics,
    avgClass,
    avgConsommation,
    thisMonth,
  };
};

// Récupérer les 3 diagnostics les plus récents
export const getRecentDiagnostics = (count: number = 3) => {
  return mockDiagnostics
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, count);
};