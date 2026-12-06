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
  Subject, catchError, debounceTime, distinctUntilChanged, merge, of, switchMap, tap,
} from 'rxjs';
import { EquipementService } from '../../core/api/equipement.service';
import { AuthService } from '../../core/auth/auth.service';
import { messageErreur } from '../../core/http/error-message';
import { Equipement, Laboratoire, StatutEquipement } from '../../core/models/models';
import { ConfirmDialog } from '../../shared/confirm-dialog';
import { EquipementForm } from './equipement-form';
import { MaintenanceDialog } from './maintenance-dialog';

const LIBELLES_STATUT: Record<StatutEquipement, string> = {
  DISPONIBLE: 'Disponible',
  EN_MAINTENANCE: 'En maintenance',
  HORS_SERVICE: 'Hors service',
};

@Component({
  selector: 'app-equipements',
  imports: [
    RouterLink, ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatIconModule,
    MatButtonModule, MatTableModule, MatSortModule, MatPaginatorModule, MatProgressBarModule,
  ],
  template: `
    <main class="page">
      <div class="entete">
        <h1>Équipements</h1>
        @if (peutGerer()) {
          <button mat-flat-button (click)="ouvrirFormulaire()">
            <mat-icon>add</mat-icon> Ajouter un équipement
          </button>
        }
      </div>

      <div class="filtres">
        <mat-form-field appearance="outline" class="recherche">
          <mat-label>Rechercher</mat-label>
          <input matInput [formControl]="recherche" placeholder="Nom ou référence" />
          <mat-icon matSuffix>search</mat-icon>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Statut</mat-label>
          <mat-select [formControl]="statut">
            <mat-option value="">Tous</mat-option>
            @for (s of statuts; track s) {
              <mat-option [value]="s">{{ libelleStatut(s) }}</mat-option>
            }
          </mat-select>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Laboratoire</mat-label>
          <mat-select [formControl]="labo">
            <mat-option [value]="null">Tous</mat-option>
            @for (l of labos(); track l.id) {
              <mat-option [value]="l.id">{{ l.nom }}</mat-option>
            }
          </mat-select>
        </mat-form-field>
      </div>

      @if (chargement()) { <mat-progress-bar mode="indeterminate" /> }
      @if (erreur()) { <p class="erreur" role="alert">{{ erreur() }}</p> }

      <div class="tableau">
        <table mat-table [dataSource]="donnees()" matSort
               [matSortActive]="tri.active" [matSortDirection]="tri.direction"
               (matSortChange)="changerTri($event)">
          <ng-container matColumnDef="nom">
            <th mat-header-cell *matHeaderCellDef mat-sort-header>Nom</th>
            <td mat-cell *matCellDef="let e">{{ e.nom }}</td>
          </ng-container>
          <ng-container matColumnDef="reference">
            <th mat-header-cell *matHeaderCellDef mat-sort-header>Référence</th>
            <td mat-cell *matCellDef="let e">{{ e.reference }}</td>
          </ng-container>
          <ng-container matColumnDef="laboratoireNom">
            <th mat-header-cell *matHeaderCellDef>Laboratoire</th>
            <td mat-cell *matCellDef="let e">{{ e.laboratoireNom }}</td>
          </ng-container>
          <ng-container matColumnDef="statut">
            <th mat-header-cell *matHeaderCellDef mat-sort-header>Statut</th>
            <td mat-cell *matCellDef="let e">
              <span [class]="'statut ' + e.statut">{{ libelleStatut(e.statut) }}</span>
            </td>
          </ng-container>
          <ng-container matColumnDef="dureeMaxHeures">
            <th mat-header-cell *matHeaderCellDef mat-sort-header>Durée max</th>
            <td mat-cell *matCellDef="let e">{{ e.dureeMaxHeures }} h</td>
          </ng-container>
          <ng-container matColumnDef="responsableNom">
            <th mat-header-cell *matHeaderCellDef>Responsable</th>
            <td mat-cell *matCellDef="let e">{{ e.responsableNom }}</td>
          </ng-container>
          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef>Actions</th>
            <td mat-cell *matCellDef="let e" class="actions">
              @if (peutReserver() && e.statut === 'DISPONIBLE') {
                <a mat-icon-button routerLink="/reservations/nouvelle" [queryParams]="{ equipementId: e.id }"
                   title="Réserver" [attr.aria-label]="'Réserver ' + e.nom">
                  <mat-icon>event_available</mat-icon>
                </a>
              }
              @if (peutGerer()) {
              <button mat-icon-button (click)="ouvrirFormulaire(e)"
                      [attr.aria-label]="'Modifier ' + e.nom" title="Modifier">
                <mat-icon>edit</mat-icon>
              </button>
              <button mat-icon-button (click)="ouvrirMaintenance(e)"
                      [attr.aria-label]="'Planifier une maintenance pour ' + e.nom" title="Maintenance">
                <mat-icon>build</mat-icon>
              </button>
              <button mat-icon-button (click)="supprimer(e)"
                      [attr.aria-label]="'Supprimer ' + e.nom" title="Supprimer">
                <mat-icon>delete</mat-icon>
              </button>
              }
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="colonnes()"></tr>
          <tr mat-row *matRowDef="let row; columns: colonnes()"></tr>
        </table>

        @if (!chargement() && !erreur() && donnees().length === 0) {
          <p class="vide">Aucun équipement ne correspond à votre recherche.</p>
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
    .recherche { flex: 1 1 16rem; }
    .tableau { overflow-x: auto; }
    .actions { white-space: nowrap; }
    .vide { text-align: center; padding: 2rem 1rem; opacity: .7; }
    .erreur { color: #b3261e; }
    .statut { padding: .15rem .6rem; border-radius: 1rem; font-size: .8125rem; white-space: nowrap; }
    .DISPONIBLE { background: #d7f0dd; color: #1b5e2f; }
    .EN_MAINTENANCE { background: #fdebc8; color: #7a4b00; }
    .HORS_SERVICE { background: #f6d6d3; color: #8c1d18; }
  `,
})
export class Equipements {
  private readonly service = inject(EquipementService);
  private readonly auth = inject(AuthService);
  private readonly dialog = inject(MatDialog);
  private readonly snack = inject(MatSnackBar);

  protected readonly statuts: StatutEquipement[] = ['DISPONIBLE', 'EN_MAINTENANCE', 'HORS_SERVICE'];
  // Les boutons sont un confort : le backend refuse de toute façon les rôles non autorisés.
  protected readonly peutGerer = computed(() => this.auth.hasRole('RESPONSABLE', 'ADMIN'));
  protected readonly peutReserver = computed(() => this.auth.hasRole('ETUDIANT', 'ENCADRANT', 'RESPONSABLE'));
  protected readonly colonnes = computed(() => {
    const base = ['nom', 'reference', 'laboratoireNom', 'statut', 'dureeMaxHeures', 'responsableNom'];
    return this.peutGerer() || this.peutReserver() ? [...base, 'actions'] : base;
  });

  protected readonly recherche = new FormControl('', { nonNullable: true });
  protected readonly statut = new FormControl<StatutEquipement | ''>('', { nonNullable: true });
  protected readonly labo = new FormControl<number | null>(null);

  protected readonly donnees = signal<Equipement[]>([]);
  protected readonly total = signal(0);
  protected readonly labos = signal<Laboratoire[]>([]);
  protected readonly chargement = signal(false);
  protected readonly erreur = signal<string | null>(null);

  protected pageIndex = 0;
  protected taille = 10;
  protected tri: Sort = { active: 'nom', direction: 'asc' };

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
              labo: this.labo.value,
              page: this.pageIndex,
              size: this.taille,
              sort: `${this.tri.active},${this.tri.direction || 'asc'}`,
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
      this.statut.valueChanges,
      this.labo.valueChanges,
    )
      .pipe(takeUntilDestroyed())
      .subscribe(() => { this.pageIndex = 0; this.declencheur.next(); });

    this.service.laboratoires().subscribe({ next: (l) => this.labos.set(l) });
    this.declencheur.next();
  }

  protected libelleStatut(s: StatutEquipement) { return LIBELLES_STATUT[s]; }

  protected changerTri(tri: Sort) {
    this.tri = tri.direction ? tri : { active: 'nom', direction: 'asc' };
    this.pageIndex = 0;
    this.declencheur.next();
  }

  protected changerPage(e: PageEvent) {
    this.pageIndex = e.pageIndex;
    this.taille = e.pageSize;
    this.declencheur.next();
  }

  protected ouvrirFormulaire(e?: Equipement) {
    this.dialog
      .open<EquipementForm, Equipement | null, boolean>(EquipementForm, {
        data: e ?? null, width: '640px', maxWidth: '95vw',
      })
      .afterClosed()
      .subscribe((ok) => {
        if (!ok) return;
        this.snack.open(e ? 'Équipement modifié.' : 'Équipement ajouté.', 'OK', { duration: 3000 });
        this.declencheur.next();
      });
  }

  protected ouvrirMaintenance(e: Equipement) {
    this.dialog
      .open(MaintenanceDialog, { data: e, width: '600px', maxWidth: '95vw' })
      .afterClosed()
      .subscribe(() => this.declencheur.next()); // le statut peut avoir changé
  }

  protected supprimer(e: Equipement) {
    this.dialog
      .open<ConfirmDialog, { titre: string; message: string; bouton: string }, boolean>(ConfirmDialog, {
        data: {
          titre: 'Supprimer l’équipement',
          message: `Supprimer « ${e.nom} » ? Cette action est définitive.`,
          bouton: 'Supprimer',
        },
      })
      .afterClosed()
      .subscribe((ok) => {
        if (!ok) return;
        this.service.supprimer(e.id).subscribe({
          next: () => {
            if (this.donnees().length === 1 && this.pageIndex > 0) this.pageIndex--;
            this.snack.open('Équipement supprimé.', 'OK', { duration: 3000 });
            this.declencheur.next();
          },
          error: (err) => this.snack.open(messageErreur(err), 'Fermer', { duration: 7000 }),
        });
      });
  }
}
