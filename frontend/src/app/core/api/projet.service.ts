import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { Projet, Utilisateur } from '../models/models';

export interface SaisieProjet {
  titre: string;
  description: string;
  quotaHeures: number;
  dateDebut: string; // AAAA-MM-JJ
  dateFin: string;
}

@Injectable({ providedIn: 'root' })
export class ProjetService {
  private readonly http = inject(HttpClient);
  private readonly api = `${environment.apiUrl}/projets`;

  lister() { return this.http.get<Projet[]>(this.api); }
  creer(s: SaisieProjet) { return this.http.post<Projet>(this.api, s); }
  modifier(id: number, s: SaisieProjet) { return this.http.put<Projet>(`${this.api}/${id}`, s); }

  ajouterMembre(id: number, userId: number) {
    return this.http.post<Projet>(`${this.api}/${id}/membres/${userId}`, null);
  }
  retirerMembre(id: number, userId: number) {
    return this.http.delete<Projet>(`${this.api}/${id}/membres/${userId}`);
  }
  modifierQuota(id: number, quotaHeures: number) {
    return this.http.patch<Projet>(`${this.api}/${id}/quota`, { quotaHeures });
  }
  /** Étudiants que l'on peut ajouter à un projet. */
  etudiants() { return this.http.get<Utilisateur[]>(`${this.api}/etudiants`); }
}
