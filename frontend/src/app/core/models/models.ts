// Modèles alignés sur docs/openapi.json
export type Role = 'ETUDIANT' | 'ENCADRANT' | 'RESPONSABLE' | 'ADMIN';
export type StatutEquipement = 'DISPONIBLE' | 'EN_MAINTENANCE' | 'HORS_SERVICE';
export type StatutReservation =
  | 'DEMANDEE' | 'VALIDEE_ENCADRANT' | 'CONFIRMEE'
  | 'EN_COURS' | 'TERMINEE' | 'REFUSEE' | 'ANNULEE';

export interface Page<T> {
  contenu: T[];
  page: number;
  size: number;
  total: number;
  totalPages: number;
}

export interface LoginRequest { email: string; motDePasse: string; }
export interface LoginResponse { token: string; }
export interface Profil { id: number; nom: string; prenom: string; email: string; role: Role; }

export interface Utilisateur {
  id: number; nom: string; prenom: string; email: string; role: Role; actif: boolean;
}
export interface Laboratoire { id: number; nom: string; localisation: string; }

export interface Equipement {
  id: number; nom: string; reference: string; description: string;
  statut: StatutEquipement; dureeMaxHeures: number; delaiMinPrevenanceHeures: number;
  laboratoireId: number; laboratoireNom: string; responsableId: number; responsableNom: string;
}
export interface Maintenance { id: number; dateDebut: string; dateFin: string; motif: string; }

export interface Projet {
  id: number; titre: string; description: string; quotaHeures: number;
  dateDebut: string; dateFin: string; encadrantId: number; membres: Utilisateur[];
}

export interface Reservation {
  id: number; equipementId: number; equipementNom: string;
  projetId: number; projetTitre: string; demandeurId: number; demandeurNom: string;
  debut: string; fin: string; objet: string; statut: StatutReservation; motifRefus: string | null;
}
export interface SaisieReservation {
  equipementId: number; projetId: number; debut: string; fin: string; objet: string;
}

export interface Creneau { debut: string; fin: string; type: string; }
export interface Disponibilite {
  equipementId: number; date: string; statut: StatutEquipement; occupes: Creneau[];
}

export interface Notification { id: number; message: string; type: string; lue: boolean; date: string; }
export interface LigneJournal {
  id: number; auteur: string; action: string; entite: string;
  entiteId: number; details: string; date: string;
}

export interface Point { libelle: string; valeur: number; quota: number | null; }
export interface Stats {
  role: Role;
  indicateurs: Record<string, number>;
  graphique: Point[];
}
