import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { LigneJournal, Page } from '../models/models';

export interface FiltresJournal {
  auteur: string; action: string; du: string; au: string;
  page: number; size: number; sort: string;
}

@Injectable({ providedIn: 'root' })
export class JournalService {
  private readonly http = inject(HttpClient);

  lister(f: FiltresJournal) {
    let params = new HttpParams().set('page', f.page).set('size', f.size).set('sort', f.sort);
    if (f.auteur.trim()) params = params.set('auteur', f.auteur.trim());
    if (f.action.trim()) params = params.set('action', f.action.trim());
    if (f.du) params = params.set('du', `${f.du}T00:00:00`);
    if (f.au) params = params.set('au', `${f.au}T23:59:59`);
    return this.http.get<Page<LigneJournal>>(`${environment.apiUrl}/journal`, { params });
  }
}
