import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { Equipement, Laboratoire, Page, StatutEquipement } from '../models/models';

export interface FiltresEquipements {
  q: string;
  statut: StatutEquipement | '';
  labo: number | null;
  page: number;
  size: number;
  sort: string; // ex. "nom,asc"
}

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

  laboratoires() {
    return this.http.get<Laboratoire[]>(`${this.api}/laboratoires`);
  }
}
