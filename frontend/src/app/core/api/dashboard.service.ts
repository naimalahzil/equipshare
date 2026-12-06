import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { Point, Stats } from '../models/models';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private readonly http = inject(HttpClient);
  private readonly api = `${environment.apiUrl}/dashboard`;

  stats() { return this.http.get<Stats>(`${this.api}/stats`); }
  /** RESPONSABLE, ADMIN */
  occupation() { return this.http.get<Point[]>(`${this.api}/occupation`); }
  /** RESPONSABLE, ADMIN */
  heuresParProjet() { return this.http.get<Point[]>(`${this.api}/heures-par-projet`); }
}
