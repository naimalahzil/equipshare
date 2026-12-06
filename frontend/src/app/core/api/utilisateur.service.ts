import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { Page, Role, Utilisateur } from '../models/models';

export interface SaisieUtilisateur {
  nom: string; prenom: string; email: string; role: Role;
  motDePasse?: string; // uniquement à la création
}

@Injectable({ providedIn: 'root' })
export class UtilisateurService {
  private readonly http = inject(HttpClient);
  private readonly api = `${environment.apiUrl}/utilisateurs`;

  lister(q: string, page: number, size: number, sort: string) {
    let params = new HttpParams().set('page', page).set('size', size).set('sort', sort);
    if (q.trim()) params = params.set('q', q.trim());
    return this.http.get<Page<Utilisateur>>(this.api, { params });
  }
  creer(s: SaisieUtilisateur) { return this.http.post<Utilisateur>(this.api, s); }
  modifier(id: number, s: SaisieUtilisateur) {
    const { nom, prenom, email, role } = s;
    return this.http.put<Utilisateur>(`${this.api}/${id}`, { nom, prenom, email, role });
  }
  activation(id: number, actif: boolean) {
    return this.http.patch<Utilisateur>(`${this.api}/${id}/activation`, { actif });
  }
}
