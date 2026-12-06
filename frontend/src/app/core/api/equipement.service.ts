import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import {
  Disponibilite, Equipement, Laboratoire, Maintenance, Page, StatutEquipement, Utilisateur,
} from '../models/models';

export interface FiltresEquipements {
  q: string;
  statut: StatutEquipement | '';
  labo: number | null;
  page: number;
  size: number;
  sort: string; // ex. "nom,asc"
}

export interface SaisieEquipement {
  nom: string;
  reference: string;
  description: string;
  statut: StatutEquipement;
  dureeMaxHeures: number | null;
  delaiMinPrevenanceHeures: number | null;
  laboratoireId: number;
  responsableId: number;
}

export interface SaisieMaintenance { dateDebut: string; dateFin: string; motif: string; }

@Injectable({ providedIn: 'root' })
export class EquipementService {
  private readonly http = inject(HttpClient);
  private readonly api = environment.apiUrl;

  lister(f: FiltresEquipements) {
    let params = new HttpParams().set('page', f.page).set('size', f.size).set('sort', f.sort);
    if (f.q.trim()) params = params.set('q', f.q.trim());
    if (f.statut) params = params.set('statut', f.statut);
    if (f.labo !== null) params = params.set('labo', f.labo);
    return this.http.get<Page<Equipement>>(`${this.api}/equipements`, { params });
  }

  creer(s: SaisieEquipement) {
    return this.http.post<Equipement>(`${this.api}/equipements`, s);
  }
  modifier(id: number, s: SaisieEquipement) {
    return this.http.put<Equipement>(`${this.api}/equipements/${id}`, s);
  }
  supprimer(id: number) {
    return this.http.delete<void>(`${this.api}/equipements/${id}`);
  }

  laboratoires() {
    return this.http.get<Laboratoire[]>(`${this.api}/laboratoires`);
  }
  /** Réservé RESPONSABLE / ADMIN : alimente la liste du formulaire. */
  responsables() {
    return this.http.get<Utilisateur[]>(`${this.api}/equipements/responsables`);
  }

  disponibilites(id: number, date: string) {
    return this.http.get<Disponibilite>(`${this.api}/equipements/${id}/disponibilites`, { params: { date } });
  }

  maintenances(id: number) {
    return this.http.get<Maintenance[]>(`${this.api}/equipements/${id}/maintenances`);
  }
  planifier(id: number, s: SaisieMaintenance) {
    return this.http.post<Maintenance>(`${this.api}/equipements/${id}/maintenances`, s);
  }
}
