import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { RouterLink } from '@angular/router';
import {
  Observable, Subject, catchError, debounceTime, distinctUntilChanged, merge, of, switchMap, tap,
} from 'rxjs';
import { EquipementService } from '../../core/api/equipement.service';
import { ReservationService } from '../../core/api/reservation.service';
import { AuthService } from '../../core/auth/auth.service';
import { messageErreur } from '../../core/http/error-message';
import { Equipement, Reservation, StatutReservation } from '../../core/models/models';
import { ConfirmDialog } from '../../shared/confirm-dialog';
import { RefusDialog } from './refus-dialog';

type Cle = 'valider' | 'confirmer' | 'refuser' | 'demarrer' | 'terminer' | 'annuler';
interface Action { cle: Cle; icone: string; libelle: string; }

const ACTIONS: Record<Cle, Action> = {
  valider: { cle: 'valider', icone: 'check_circle', libelle: 'Valider' },
  confirmer: { cle: 'confirmer', icone: 'done_all', libelle: 'Confirmer' },
  refuser: { cle: 'refuser', icone: 'cancel', libelle: 'Refuser' },
  demarrer: { cle: 'demarrer', icone: 'play_arrow', libelle: 'Démarrer l’utilisation' },
  terminer: { cle: 'terminer', icone: 'stop_circle', libelle: 'Terminer l’utilisation' },
  annuler: { cle: 'annuler', icone: 'event_busy', libelle: 'Annuler' },
};

const LIBELLES_STATUT: Record<StatutReservation, string> = {
  DEMANDEE: 'En attente',
  VALIDEE_ENCADRANT: 'Validée par l’encadrant',
  CONFIRMEE: 'Confirmée',
  EN_COURS: 'En cours',
  TERMINEE: 'Terminée',
  REFUSEE: 'Refusée',
  ANNULEE: 'Annulée',
};

@Component({
  selector: 'app-reservations',
  imports: [
    DatePipe, RouterLink, ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatSelectModule,
    MatIconModule, MatButtonModule, MatTableModule, MatSortModule, MatPaginatorModule,
    MatProgressBarModule,
  ],
  template: `
    <main class="page">
      <div class="entete">
        <h1>Réservations</h1>
        @if (peutReserver()) {
          <a mat-flat-button routerLink="/reservations/nouvelle">
            <mat-icon>add</mat-icon> Nouvelle réservation
          </a>
        }
      </div>

      <div class="filtres">
        <mat-form-field appearance="outline" class="recherche">
          <mat-label>Rechercher</mat-label>
          <input matInput [formControl]="recherche" />
          <mat-icon matSuffix>search</mat-icon>
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Statut</mat-label>
          <mat-select [formControl]="statut">
            <mat-option value="">Tous</mat-option>
            @for (s of statuts; track s) { <mat-option [value]="s">{{ libelleStatut(s) }}</mat-option> }
          </mat-select>
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Équipement</mat-label>
          <mat-select [formControl]="equipement">
            <mat-option [value]="null">Tous</mat-option>
            @for (e of equipements(); track e.id) { <mat-option [value]="e.id">{{ e.nom }}</mat-option> }
          </mat-select>
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Du</mat-label>
          <input matInput type="date" [formControl]="du" />
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Au</mat-label>
          <input matInput type="date" [formControl]="au" />
        </mat-form-field>
      </div>

      @if (chargement()) { <mat-progress-bar mode="indeterminate" /> }
      @if (erreur()) { <p class="erreur" role="alert">{{ erreur() }}</p> }

      <div class="tableau">
        <table mat-table [dataSource]="donnees()" matSort
               [matSortActive]="tri.active" [matSortDirection]="tri.direction"
               (matSortChange)="changerTri($event)">
          <ng-container matColumnDef="equipementNom">
            <th mat-header-cell *matHeaderCellDef>Équipement</th>
            <td mat-cell *matCellDef="let r">{{ r.equipementNom }}</td>
          </ng-container>
          <ng-container matColumnDef="projetTitre">
            <th mat-header-cell *matHeaderCellDef>Projet</th>
            <td mat-cell *matCellDef="let r">{{ r.projetTitre }}</td>
          </ng-container>
          <ng-container matColumnDef="demandeurNom">
            <th mat-header-cell *matHeaderCellDef>Demandeur</th>
            <td mat-cell *matCellDef="let r">{{ r.demandeurNom }}</td>
          </ng-container>
          <ng-container matColumnDef="debut">
            <th mat-header-cell *matHeaderCellDef mat-sort-header>Début</th>
            <td mat-cell *matCellDef="let r">{{ r.debut | date: 'dd/MM/yyyy HH:mm' }}</td>
          </ng-container>
          <ng-container matColumnDef="fin">
            <th mat-header-cell *matHeaderCellDef mat-sort-header>Fin</th>
            <td mat-cell *matCellDef="let r">{{ r.fin | date: 'dd/MM/yyyy HH:mm' }}</td>
          </ng-container>
          <ng-container matColumnDef="objet">
            <th mat-header-cell *matHeaderCellDef>Objet</th>
            <td mat-cell *matCellDef="let r" class="objet">{{ r.objet }}</td>
          </ng-container>
          <ng-container matColumnDef="statut">
            <th mat-header-cell *matHeaderCellDef mat-sort-header>Statut</th>
            <td mat-cell *matCellDef="let r">
              <span [class]="'statut ' + r.statut">{{ libelleStatut(r.statut) }}</span>
              @if (r.motifRefus) { <small class="motif">{{ r.motifRefus }}</small> }
            </td>
          </ng-container>
          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef>Actions</th>
            <td mat-cell *matCellDef="let r" class="actions">
              @for (a of actions(r); track a.cle) {
                <button mat-icon-button (click)="executer(a.cle, r)" [disabled]="enCours() === r.id"
                        [title]="a.libelle" [attr.aria-label]="a.libelle + ' : ' + r.equipementNom">
                  <mat-icon>{{ a.icone }}</mat-icon>
                </button>
              }
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="colonnes"></tr>
          <tr mat-row *matRowDef="let row; columns: colonnes"></tr>
        </table>

        @if (!chargement() && !erreur() && donnees().length === 0) {
          <p class="vide">Aucune réservation ne correspond à votre recherche.</p>
        }
      </div>

      <mat-paginator [length]="total()" [pageIndex]="pageIndex" [pageSize]="taille"
                     [pageSizeOptions]="[5, 10, 25]" (page)="changerPage($event)" />
    </main>
  `,
  styles: `
    .page { padding: 1.5rem; }
    .entete { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; margin-bottom: 1rem; }
    h1 { margin: 0; }
    .filtres { display: flex; flex-wrap: wrap; gap: 1rem; }
    .recherche { flex: 1 1 14rem; }
    .tableau { overflow-x: auto; }
    .objet { max-width: 16rem; }
    .actions { white-space: nowrap; }
    .vide { text-align: center; padding: 2rem 1rem; opacity: .7; }
    .erreur { color: #b3261e; }
    .motif { display: block; opacity: .75; margin-top: .25rem; max-width: 14rem; }
    .statut { padding: .15rem .6rem; border-radius: 1rem; font-size: .8125rem; white-space: nowrap; }
    .DEMANDEE { background: #fdebc8; color: #7a4b00; }
    .VALIDEE_ENCADRANT { background: #dbe7fb; color: #1d3b72; }
    .CONFIRMEE { background: #d7ecf0; color: #0d4a57; }
    .EN_COURS { background: #d7f0dd; color: #1b5e2f; }
    .TERMINEE { background: #e5e5e5; color: #444; }
    .REFUSEE { background: #f6d6d3; color: #8c1d18; }
    .ANNULEE { background: #ece4d6; color: #5c4a2a; }
  `,
})
export class Reservations {
  private readonly service = inject(ReservationService);
  private readonly equipementService = inject(EquipementService);
  private readonly auth = inject(AuthService);
  private readonly dialog = inject(MatDialog);
  private readonly snack = inject(MatSnackBar);

  // L'ADMIN ne réserve pas (moindre privilège) ; le backend l'impose aussi.
  protected readonly peutReserver = computed(() => this.auth.hasRole('ETUDIANT', 'ENCADRANT', 'RESPONSABLE'));
  protected readonly statuts = Object.keys(LIBELLES_STATUT) as StatutReservation[];
  protected readonly colonnes = [
    'equipementNom', 'projetTitre', 'demandeurNom', 'debut', 'fin', 'objet', 'statut', 'actions',
  ];

  protected readonly recherche = new FormControl('', { nonNullable: true });
  protected readonly statut = new FormControl<StatutReservation | ''>('', { nonNullable: true });
  protected readonly equipement = new FormControl<number | null>(null);
  protected readonly du = new FormControl('', { nonNullable: true });
  protected readonly au = new FormControl('', { nonNullable: true });

  protected readonly donnees = signal<Reservation[]>([]);
  protected readonly total = signal(0);
  protected readonly equipements = signal<Equipement[]>([]);
  protected readonly chargement = signal(false);
  protected readonly erreur = signal<string | null>(null);
  protected readonly enCours = signal<number | null>(null);

  protected pageIndex = 0;
  protected taille = 10;
  protected tri: Sort = { active: 'debut', direction: 'desc' };

  private readonly declencheur = new Subject<void>();

  constructor() {
    this.declencheur
      .pipe(
        tap(() => { this.chargement.set(true); this.erreur.set(null); }),
        switchMap(() =>
          this.service
            .lister({
              q: this.recherche.value,
              statut: this.statut.value,
              equipementId: this.equipement.value,
              du: this.du.value,
              au: this.au.value,
              page: this.pageIndex,
              size: this.taille,
              sort: `${this.tri.active},${this.tri.direction || 'desc'}`,
            })
            .pipe(catchError((err) => { this.erreur.set(messageErreur(err)); return of(null); })),
        ),
        takeUntilDestroyed(),
      )
      .subscribe((page) => {
        this.chargement.set(false);
        if (page) { this.donnees.set(page.contenu); this.total.set(page.total); }
      });

    merge(
      this.recherche.valueChanges.pipe(debounceTime(300), distinctUntilChanged()),
      this.statut.valueChanges, this.equipement.valueChanges,
      this.du.valueChanges, this.au.valueChanges,
    )
      .pipe(takeUntilDestroyed())
      .subscribe(() => { this.pageIndex = 0; this.declencheur.next(); });

    this.equipementService
      .lister({ q: '', statut: '', labo: null, page: 0, size: 100, sort: 'nom,asc' })
      .subscribe({ next: (p) => this.equipements.set(p.contenu) });
    this.declencheur.next();
  }

  protected libelleStatut(s: StatutReservation) { return LIBELLES_STATUT[s]; }

  protected changerTri(tri: Sort) {
    this.tri = tri.direction ? tri : { active: 'debut', direction: 'desc' };
    this.pageIndex = 0;
    this.declencheur.next();
  }

  protected changerPage(e: PageEvent) {
    this.pageIndex = e.pageIndex;
    this.taille = e.pageSize;
    this.declencheur.next();
  }

  /** Actions proposées selon le rôle et le statut. Le backend revérifie tout (403 / 409). */
  protected actions(r: Reservation): Action[] {
    const role = this.auth.role();
    const moi = this.auth.profil()?.id;
    const liste: Action[] = [];
    if (role === 'ENCADRANT' && r.statut === 'DEMANDEE') liste.push(ACTIONS.valider);
    if (role === 'RESPONSABLE' && r.statut === 'VALIDEE_ENCADRANT') liste.push(ACTIONS.confirmer);
    if (role === 'RESPONSABLE' && r.statut === 'CONFIRMEE') liste.push(ACTIONS.demarrer);
    if (role === 'RESPONSABLE' && r.statut === 'EN_COURS') liste.push(ACTIONS.terminer);
    if (
      (role === 'ENCADRANT' && r.statut === 'DEMANDEE') ||
      (role === 'RESPONSABLE' && (r.statut === 'DEMANDEE' || r.statut === 'VALIDEE_ENCADRANT'))
    ) liste.push(ACTIONS.refuser);
    if (
      r.demandeurId === moi &&
      ['DEMANDEE', 'VALIDEE_ENCADRANT', 'CONFIRMEE'].includes(r.statut) &&
      new Date(r.debut) > new Date()
    ) liste.push(ACTIONS.annuler);
    return liste;
  }

  protected executer(cle: Cle, r: Reservation) {
    switch (cle) {
      case 'valider': return this.appliquer(this.service.validerEncadrant(r.id), 'Réservation validée.', r);
      case 'confirmer': return this.appliquer(this.service.confirmer(r.id), 'Réservation confirmée.', r);
      case 'demarrer': return this.appliquer(this.service.demarrer(r.id), 'Utilisation démarrée.', r);
      case 'terminer':
        return this.confirmer('Terminer l’utilisation', 'Terminer', `Terminer l’utilisation de « ${r.equipementNom} » ? Les heures seront comptées dans le quota du projet.`,
          () => this.appliquer(this.service.terminer(r.id), 'Utilisation terminée.', r));
      case 'annuler':
        return this.confirmer('Annuler la réservation', 'Annuler la réservation', `Annuler votre réservation de « ${r.equipementNom} » ?`,
          () => this.appliquer(this.service.annuler(r.id), 'Réservation annulée.', r));
      case 'refuser':
        return this.dialog
          .open<RefusDialog, Reservation, string>(RefusDialog, { data: r, width: '480px', maxWidth: '95vw' })
          .afterClosed()
          .subscribe((motif) => {
            if (motif) this.appliquer(this.service.refuser(r.id, motif), 'Réservation refusée.', r);
          });
    }
  }

  private confirmer(titre: string, bouton: string, message: string, suite: () => void) {
    this.dialog
      .open<ConfirmDialog, { titre: string; message: string; bouton: string }, boolean>(ConfirmDialog, {
        data: { titre, message, bouton },
      })
      .afterClosed()
      .subscribe((ok) => { if (ok) suite(); });
  }

  private appliquer(appel: Observable<Reservation>, succes: string, r: Reservation) {
    this.enCours.set(r.id);
    appel.subscribe({
      next: () => {
        this.enCours.set(null);
        this.snack.open(succes, 'OK', { duration: 3000 });
        this.declencheur.next();
      },
      error: (err) => {
        this.enCours.set(null);
        this.snack.open(messageErreur(err), 'Fermer', { duration: 7000 });
        this.declencheur.next(); // le statut a pu changer entre-temps
      },
    });
  }
}
