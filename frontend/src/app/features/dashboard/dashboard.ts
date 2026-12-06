import { formatDate } from '@angular/common';
import { Component, LOCALE_ID, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { RouterLink } from '@angular/router';
import { DashboardService } from '../../core/api/dashboard.service';
import { AuthService } from '../../core/auth/auth.service';
import { messageErreur } from '../../core/http/error-message';
import { Point, Role, Stats } from '../../core/models/models';
import { Graphique, Serie } from '../../shared/graphique';

interface Tuile { cle: string; libelle: string; valeur: string; details: { libelle: string; valeur: string }[]; }
interface Raccourci { libelle: string; lien: string; icone: string; }

const LIBELLES: Record<string, string> = {
  reservationsAVenir: 'Réservations à venir',
  enAttente: 'En attente',
  heuresCeMois: 'Heures utilisées ce mois',
  demandesAValider: 'Demandes à valider',
  quotaRestant: 'Quota restant par projet',
  reservationsDuMois: 'Réservations du mois',
  demandesAConfirmer: 'Demandes à confirmer',
  tauxOccupation: 'Taux d’occupation',
  equipementsEnMaintenance: 'Équipements en maintenance',
  utilisateursActifs: 'Utilisateurs actifs',
  reservationsTotales: 'Réservations totales',
  equipements: 'Équipements',
};

const TITRES_GRAPHIQUE: Record<Role, string> = {
  ETUDIANT: 'Mes heures par mois',
  ENCADRANT: 'Heures consommées et quota par projet',
  RESPONSABLE: 'Taux d’occupation par équipement',
  ADMIN: 'Réservations par statut',
};

const STATUTS: Record<string, string> = {
  DEMANDEE: 'En attente', VALIDEE_ENCADRANT: 'Validée encadrant', CONFIRMEE: 'Confirmée',
  EN_COURS: 'En cours', TERMINEE: 'Terminée', REFUSEE: 'Refusée', ANNULEE: 'Annulée',
};

const RACCOURCIS: Record<Role, Raccourci[]> = {
  ETUDIANT: [
    { libelle: 'Nouvelle réservation', lien: '/reservations/nouvelle', icone: 'add_circle' },
    { libelle: 'Mes réservations', lien: '/reservations', icone: 'event_available' },
    { libelle: 'Catalogue d’équipements', lien: '/equipements', icone: 'precision_manufacturing' },
    { libelle: 'Mes projets', lien: '/projets', icone: 'folder_open' },
  ],
  ENCADRANT: [
    { libelle: 'Demandes à valider', lien: '/reservations', icone: 'fact_check' },
    { libelle: 'Mes projets', lien: '/projets', icone: 'folder_open' },
    { libelle: 'Nouvelle réservation', lien: '/reservations/nouvelle', icone: 'add_circle' },
    { libelle: 'Catalogue d’équipements', lien: '/equipements', icone: 'precision_manufacturing' },
  ],
  RESPONSABLE: [
    { libelle: 'Réservations à traiter', lien: '/reservations', icone: 'event_available' },
    { libelle: 'Équipements et maintenance', lien: '/equipements', icone: 'precision_manufacturing' },
    { libelle: 'Quotas des projets', lien: '/projets', icone: 'folder_open' },
    { libelle: 'Nouvelle réservation', lien: '/reservations/nouvelle', icone: 'add_circle' },
    { libelle: 'Journal d’audit', lien: '/journal', icone: 'history' },
  ],
  ADMIN: [
    { libelle: 'Équipements', lien: '/equipements', icone: 'precision_manufacturing' },
    { libelle: 'Projets', lien: '/projets', icone: 'folder_open' },
    { libelle: 'Réservations', lien: '/reservations', icone: 'event_available' },
    { libelle: 'Utilisateurs', lien: '/utilisateurs', icone: 'group' },
    { libelle: 'Journal d’audit', lien: '/journal', icone: 'history' },
  ],
};

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink, MatIconModule, MatButtonModule, MatProgressBarModule, Graphique],
  template: `
    <main class="page">
      <h1>Bonjour {{ auth.profil()?.prenom }}</h1>

      @if (chargement()) { <mat-progress-bar mode="indeterminate" /> }
      @if (erreur()) {
        <p class="erreur" role="alert">{{ erreur() }}</p>
        <button mat-stroked-button (click)="charger()">Réessayer</button>
      }

      @if (stats()) {
        <section class="tuiles" aria-label="Indicateurs">
          @for (t of tuiles(); track t.cle) {
            <article class="tuile">
              <h2>{{ t.libelle }}</h2>
              @if (t.details.length === 0) {
                <p class="valeur">{{ t.valeur }}</p>
              } @else {
                <ul>
                  @for (d of t.details; track d.libelle) {
                    <li><span>{{ d.libelle }}</span><strong>{{ d.valeur }}</strong></li>
                  }
                </ul>
              }
            </article>
          }
        </section>

        <section class="graphiques">
          <div class="carte">
            @if (labels().length > 0) {
              <app-graphique [titre]="titreGraphique()" [type]="typeGraphique()" [labels]="labels()" [series]="series()" />
            } @else {
              <p class="vide">Pas encore de données à afficher pour « {{ titreGraphique() }} ».</p>
            }
          </div>
          @if (heures().length > 0) {
            <div class="carte">
              <app-graphique titre="Heures consommées et quota par projet" [labels]="labelsHeures()" [series]="seriesHeures()" />
            </div>
          }
        </section>

        <section aria-label="Raccourcis">
          <h2 class="titre-section">Raccourcis</h2>
          <div class="raccourcis">
            @for (r of raccourcis(); track r.lien + r.libelle) {
              <a mat-stroked-button [routerLink]="r.lien"><mat-icon>{{ r.icone }}</mat-icon> {{ r.libelle }}</a>
            }
          </div>
        </section>
      }
    </main>
  `,
  styles: `
    .page { padding: 1.5rem; }
    h1 { margin: 0 0 1.25rem; }
    .erreur { color: #b3261e; }
    .tuiles { display: grid; grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr)); gap: 1rem; margin-bottom: 1.5rem; }
    .tuile, .carte { border: 1px solid color-mix(in srgb, currentColor 18%, transparent); border-radius: .75rem; padding: 1rem 1.25rem; }
    .tuile h2 { margin: 0 0 .5rem; font-size: .9375rem; font-weight: 500; opacity: .75; }
    .valeur { margin: 0; font-size: 2.25rem; font-weight: 600; line-height: 1.1; }
    .tuile ul { list-style: none; margin: 0; padding: 0; display: grid; gap: .25rem; }
    .tuile li { display: flex; justify-content: space-between; gap: 1rem; }
    .graphiques { display: grid; grid-template-columns: repeat(auto-fit, minmax(22rem, 1fr)); gap: 1rem; margin-bottom: 1.5rem; }
    .vide { opacity: .7; }
    .titre-section { font-size: 1.125rem; margin: 0 0 .75rem; }
    .raccourcis { display: flex; flex-wrap: wrap; gap: .75rem; }
  `,
})
export class Dashboard {
  protected readonly auth = inject(AuthService);
  private readonly service = inject(DashboardService);
  private readonly locale = inject(LOCALE_ID);

  protected readonly stats = signal<Stats | null>(null);
  protected readonly heures = signal<Point[]>([]);
  protected readonly chargement = signal(false);
  protected readonly erreur = signal<string | null>(null);

  private readonly role = computed(() => this.auth.role() ?? 'ETUDIANT');
  protected readonly raccourcis = computed(() => RACCOURCIS[this.role()]);
  protected readonly titreGraphique = computed(() => TITRES_GRAPHIQUE[this.role()]);
  protected readonly typeGraphique = computed(() => (this.role() === 'ADMIN' ? 'doughnut' : 'bar'));

  protected readonly labels = computed(() => (this.stats()?.graphique ?? []).map((p) => this.libelle(p.libelle)));
  protected readonly series = computed<Serie[]>(() => {
    const points = this.stats()?.graphique ?? [];
    const valeurs: Serie = { label: this.avecQuota(points) ? 'Heures consommées' : this.titreGraphique(), data: points.map((p) => p.valeur) };
    return this.avecQuota(points) ? [valeurs, { label: 'Quota', data: points.map((p) => p.quota ?? 0) }] : [valeurs];
  });

  protected readonly labelsHeures = computed(() => this.heures().map((p) => p.libelle));
  protected readonly seriesHeures = computed<Serie[]>(() => [
    { label: 'Heures consommées', data: this.heures().map((p) => p.valeur) },
    { label: 'Quota', data: this.heures().map((p) => p.quota ?? 0) },
  ]);

  protected readonly tuiles = computed<Tuile[]>(() =>
    Object.entries(this.stats()?.indicateurs ?? {}).map(([cle, v]) => this.tuile(cle, v)),
  );

  constructor() { this.charger(); }

  protected charger() {
    this.chargement.set(true);
    this.erreur.set(null);
    this.service.stats().subscribe({
      next: (s) => { this.stats.set(s); this.chargement.set(false); },
      error: (e) => { this.erreur.set(messageErreur(e)); this.chargement.set(false); },
    });
    if (this.auth.hasRole('RESPONSABLE', 'ADMIN')) {
      this.service.heuresParProjet().subscribe({ next: (h) => this.heures.set(h), error: () => {} });
    }
  }

  private avecQuota(points: Point[]) { return points.some((p) => p.quota !== null && p.quota !== undefined); }

  private libelle(l: string) {
    if (STATUTS[l]) return STATUTS[l];
    if (/^\d{4}-\d{2}$/.test(l)) return formatDate(`${l}-01`, 'MMM y', this.locale);
    return l;
  }

  private tuile(cle: string, v: unknown): Tuile {
    const libelle = LIBELLES[cle] ?? this.humaniser(cle);
    if (Array.isArray(v)) {
      const details = v.map((x, i) =>
        x && typeof x === 'object' && 'libelle' in x
          ? { libelle: String((x as { libelle: unknown }).libelle), valeur: this.formater(cle, (x as { valeur?: unknown }).valeur) }
          : { libelle: String(i + 1), valeur: this.formater(cle, x) },
      );
      return { cle, libelle, valeur: '', details };
    }
    if (v && typeof v === 'object') {
      const details = Object.entries(v).map(([k, x]) => ({ libelle: k, valeur: this.formater(cle, x) }));
      return { cle, libelle, valeur: '', details };
    }
    return { cle, libelle, valeur: this.formater(cle, v), details: [] };
  }

  private formater(cle: string, v: unknown): string {
    if (v === null || v === undefined) return '—';
    if (typeof v === 'number') {
      const n = Number.isInteger(v) ? String(v) : v.toLocaleString('fr', { maximumFractionDigits: 1 });
      if (/taux/i.test(cle)) return `${n} %`;
      if (/heure|quota/i.test(cle)) return `${n} h`;
      return n;
    }
    return String(v);
  }

  private humaniser(cle: string) {
    const t = cle.replace(/([A-Z])/g, ' $1').toLowerCase();
    return t.charAt(0).toUpperCase() + t.slice(1);
  }
}
