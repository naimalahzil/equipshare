import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { Subject, catchError, debounceTime, distinctUntilChanged, of, switchMap, tap } from 'rxjs';
import { UtilisateurService } from '../../core/api/utilisateur.service';
import { AuthService } from '../../core/auth/auth.service';
import { messageErreur } from '../../core/http/error-message';
import { Utilisateur } from '../../core/models/models';
import { ConfirmDialog } from '../../shared/confirm-dialog';
import { LIBELLES_ROLE, UtilisateurForm } from './utilisateur-form';

@Component({
  selector: 'app-utilisateurs',
  imports: [
    ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatIconModule, MatButtonModule,
    MatTableModule, MatSortModule, MatPaginatorModule, MatProgressBarModule,
  ],
  template: `
    <main class="page">
      <div class="entete">
        <h1>Utilisateurs</h1>
        <button mat-flat-button (click)="ouvrirFormulaire()"><mat-icon>person_add</mat-icon> Nouvel utilisateur</button>
      </div>

      <mat-form-field appearance="outline" class="recherche">
        <mat-label>Rechercher</mat-label>
        <input matInput [formControl]="recherche" placeholder="Nom, prénom ou email" />
        <mat-icon matSuffix>search</mat-icon>
      </mat-form-field>

      @if (chargement()) { <mat-progress-bar mode="indeterminate" /> }
      @if (erreur()) { <p class="erreur" role="alert">{{ erreur() }}</p> }

      <div class="tableau">
        <table mat-table [dataSource]="donnees()" matSort [matSortActive]="tri.active"
               [matSortDirection]="tri.direction" (matSortChange)="changerTri($event)">
          <ng-container matColumnDef="nom">
            <th mat-header-cell *matHeaderCellDef mat-sort-header>Nom</th>
            <td mat-cell *matCellDef="let u">{{ u.nom }}</td>
          </ng-container>
          <ng-container matColumnDef="prenom">
            <th mat-header-cell *matHeaderCellDef mat-sort-header>Prénom</th>
            <td mat-cell *matCellDef="let u">{{ u.prenom }}</td>
          </ng-container>
          <ng-container matColumnDef="email">
            <th mat-header-cell *matHeaderCellDef mat-sort-header>Email</th>
            <td mat-cell *matCellDef="let u">{{ u.email }}</td>
          </ng-container>
          <ng-container matColumnDef="role">
            <th mat-header-cell *matHeaderCellDef mat-sort-header>Rôle</th>
            <td mat-cell *matCellDef="let u">{{ libelleRole(u.role) }}</td>
          </ng-container>
          <ng-container matColumnDef="actif">
            <th mat-header-cell *matHeaderCellDef>Statut</th>
            <td mat-cell *matCellDef="let u">
              <span [class]="'statut ' + (u.actif ? 'ACTIF' : 'INACTIF')">{{ u.actif ? 'Actif' : 'Désactivé' }}</span>
            </td>
          </ng-container>
          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef>Actions</th>
            <td mat-cell *matCellDef="let u" class="actions">
              <button mat-icon-button (click)="ouvrirFormulaire(u)" title="Modifier"
                      [attr.aria-label]="'Modifier ' + u.prenom + ' ' + u.nom">
                <mat-icon>edit</mat-icon>
              </button>
              <button mat-icon-button (click)="basculer(u)" [disabled]="estMoi(u)"
                      [title]="estMoi(u) ? 'Vous ne pouvez pas désactiver votre propre compte' : (u.actif ? 'Désactiver' : 'Activer')"
                      [attr.aria-label]="(u.actif ? 'Désactiver ' : 'Activer ') + u.prenom + ' ' + u.nom">
                <mat-icon>{{ u.actif ? 'block' : 'check_circle' }}</mat-icon>
              </button>
            </td>
          </ng-container>
          <tr mat-header-row *matHeaderRowDef="colonnes"></tr>
          <tr mat-row *matRowDef="let row; columns: colonnes"></tr>
        </table>

        @if (!chargement() && !erreur() && donnees().length === 0) {
          <p class="vide">Aucun utilisateur ne correspond à votre recherche.</p>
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
    .recherche { width: min(100%, 24rem); }
    .tableau { overflow-x: auto; }
    .actions { white-space: nowrap; }
    .vide { text-align: center; padding: 2rem 1rem; opacity: .7; }
    .erreur { color: #b3261e; }
    .statut { padding: .15rem .6rem; border-radius: 1rem; font-size: .8125rem; }
    .ACTIF { background: #d7f0dd; color: #1b5e2f; }
    .INACTIF { background: #e5e5e5; color: #444; }
  `,
})
export class Utilisateurs {
  private readonly service = inject(UtilisateurService);
  private readonly auth = inject(AuthService);
  private readonly dialog = inject(MatDialog);
  private readonly snack = inject(MatSnackBar);

  protected readonly colonnes = ['nom', 'prenom', 'email', 'role', 'actif', 'actions'];
  protected readonly recherche = new FormControl('', { nonNullable: true });
  protected readonly donnees = signal<Utilisateur[]>([]);
  protected readonly total = signal(0);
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
            .lister(this.recherche.value, this.pageIndex, this.taille, `${this.tri.active},${this.tri.direction || 'asc'}`)
            .pipe(catchError((e) => { this.erreur.set(messageErreur(e)); return of(null); })),
        ),
        takeUntilDestroyed(),
      )
      .subscribe((page) => {
        this.chargement.set(false);
        if (page) { this.donnees.set(page.contenu); this.total.set(page.total); }
      });

    this.recherche.valueChanges
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed())
      .subscribe(() => { this.pageIndex = 0; this.declencheur.next(); });

    this.declencheur.next();
  }

  protected libelleRole(r: Utilisateur['role']) { return LIBELLES_ROLE[r]; }
  protected estMoi(u: Utilisateur) { return u.id === this.auth.profil()?.id; }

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

  protected ouvrirFormulaire(u?: Utilisateur) {
    this.dialog
      .open<UtilisateurForm, Utilisateur | null, boolean>(UtilisateurForm, { data: u ?? null, width: '560px', maxWidth: '95vw' })
      .afterClosed()
      .subscribe((ok) => {
        if (!ok) return;
        this.snack.open(u ? 'Utilisateur modifié.' : 'Utilisateur créé.', 'OK', { duration: 3000 });
        this.declencheur.next();
      });
  }

  protected basculer(u: Utilisateur) {
    const desactiver = u.actif;
    this.dialog
      .open<ConfirmDialog, { titre: string; message: string; bouton: string }, boolean>(ConfirmDialog, {
        data: {
          titre: desactiver ? 'Désactiver le compte' : 'Activer le compte',
          message: desactiver
            ? `${u.prenom} ${u.nom} ne pourra plus se connecter.`
            : `${u.prenom} ${u.nom} pourra de nouveau se connecter.`,
          bouton: desactiver ? 'Désactiver' : 'Activer',
        },
      })
      .afterClosed()
      .subscribe((ok) => {
        if (!ok) return;
        this.service.activation(u.id, !desactiver).subscribe({
          next: () => {
            this.snack.open(desactiver ? 'Compte désactivé.' : 'Compte activé.', 'OK', { duration: 3000 });
            this.declencheur.next();
          },
          error: (e) => this.snack.open(messageErreur(e), 'Fermer', { duration: 7000 }),
        });
      });
  }
}
