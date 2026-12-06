import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { Page, Reservation, SaisieReservation, StatutReservation } from '../models/models';

export interface FiltresReservations {
  q: string;
  statut: StatutReservation | '';
  equipementId: number | null;
  du: string; // AAAA-MM-JJ ou vide
  au: string;
  page: number;
  size: number;
  sort: string;
}

@Injectable({ providedIn: 'root' })
export class ReservationService {
  private readonly http = inject(HttpClient);
  private readonly api = `${environment.apiUrl}/reservations`;

  lister(f: FiltresReservations) {
    let params = new HttpParams().set('page', f.page).set('size', f.size).set('sort', f.sort);
    if (f.q.trim()) params = params.set('q', f.q.trim());
    if (f.statut) params = params.set('statut', f.statut);
    if (f.equipementId !== null) params = params.set('equipementId', f.equipementId);
    if (f.du) params = params.set('du', `${f.du}T00:00:00`);
    if (f.au) params = params.set('au', `${f.au}T23:59:59`);
    return this.http.get<Page<Reservation>>(this.api, { params });
  }

  creer(s: SaisieReservation) { return this.http.post<Reservation>(this.api, s); }
  validerEncadrant(id: number) { return this.http.patch<Reservation>(`${this.api}/${id}/valider-encadrant`, null); }
  confirmer(id: number) { return this.http.patch<Reservation>(`${this.api}/${id}/confirmer`, null); }
  refuser(id: number, motif: string) { return this.http.patch<Reservation>(`${this.api}/${id}/refuser`, { motif }); }
  demarrer(id: number) { return this.http.patch<Reservation>(`${this.api}/${id}/demarrer`, null); }
  terminer(id: number) { return this.http.patch<Reservation>(`${this.api}/${id}/terminer`, null); }
  annuler(id: number) { return this.http.patch<Reservation>(`${this.api}/${id}/annuler`, null); }
}
