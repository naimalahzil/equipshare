import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { forkJoin, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Notification } from '../models/models';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly http = inject(HttpClient);
  private readonly api = `${environment.apiUrl}/notifications`;

  readonly liste = signal<Notification[]>([]);
  readonly nonLues = computed(() => this.liste().filter((n) => !n.lue).length);

  /** Appelé régulièrement (polling) ; les erreurs réseau sont ignorées, le prochain tour réessaiera. */
  charger() {
    this.http.get<Notification[]>(this.api).subscribe({
      next: (l) => this.liste.set(l),
      error: () => {},
    });
  }

  marquerLue(id: number) {
    return this.http.patch(`${this.api}/${id}/lue`, null).pipe(
      tap(() => this.liste.update((l) => l.map((n) => (n.id === id ? { ...n, lue: true } : n)))),
    );
  }

  toutMarquerLue() {
    const ids = this.liste().filter((n) => !n.lue).map((n) => n.id);
    return forkJoin(ids.map((id) => this.marquerLue(id)));
  }
}
