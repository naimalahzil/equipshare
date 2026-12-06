import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { Subject, catchError, debounceTime, distinctUntilChanged, merge, of, switchMap, tap } from 'rxjs';
import { JournalService } from '../../core/api/journal.service';
import { messageErreur } from '../../core/http/error-message';
import { LigneJournal } from '../../core/models/models';

@Component({
  selector: 'app-journal',
  imports: [
    DatePipe, ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatIconModule,
    MatTableModule, MatSortModule, MatPaginatorModule, MatProgressBarModule,
  ],
  template: `
    <main class="page">
      <h1>Journal d’audit</h1>

      <div class="filtres">
        <mat-form-field appearance="outline">
          <mat-label>Auteur</mat-label>
          <input matInput [formControl]="auteur" />
          <mat-icon matSuffix>person_search</mat-icon>
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Action</mat-label>
          <input matInput [formControl]="action" />
          <mat-icon matSuffix>search</mat-icon>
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
        <table mat-table [dataSource]="donnees()" matSort [matSortActive]="tri.active"
               [matSortDirection]="tri.direction" (matSortChange)="changerTri($event)">
          <ng-container matColumnDef="date">
            <th mat-header-cell *matHeaderCellDef mat-sort-header="dateAction">Date</th>
            <td mat-cell *matCellDef="let l" class="date">{{ l.date | date: 'dd/MM/yyyy HH:mm:ss' }}</td>
          </ng-container>
          <ng-container matColumnDef="auteur">
            <th mat-header-cell *matHeaderCellDef>Auteur</th>
            <td mat-cell *matCellDef="let l">{{ l.auteur }}</td>
          </ng-container>
          <ng-container matColumnDef="action">
            <th mat-header-cell *matHeaderCellDef>Action</th>
            <td mat-cell *matCellDef="let l"><code>{{ l.action }}</code></td>
          </ng-container>
          <ng-container matColumnDef="entite">
            <th mat-header-cell *matHeaderCellDef>Élément</th>
            <td mat-cell *matCellDef="let l">{{ l.entite }} n° {{ l.entiteId }}</td>
          </ng-container>
          <ng-container matColumnDef="details">
            <th mat-header-cell *matHeaderCellDef>Détails</th>
            <td mat-cell *matCellDef="let l" class="details">{{ l.details }}</td>
          </ng-container>
          <tr mat-header-row *matHeaderRowDef="colonnes"></tr>
          <tr mat-row *matRowDef="let row; columns: colonnes"></tr>
        </table>

        @if (!chargement() && !erreur() && donnees().length === 0) {
          <p class="vide">Aucune entrée du journal ne correspond à votre recherche.</p>
        }
      </div>

      <mat-paginator [length]="total()" [pageIndex]="pageIndex" [pageSize]="taille"
                     [pageSizeOptions]="[10, 20, 50]" (page)="changerPage($event)" />
    </main>
  `,
  styles: `
    .page { padding: 1.5rem; }
    h1 { margin: 0 0 1rem; }
    .filtres { display: flex; flex-wrap: wrap; gap: 1rem; }
    .tableau { overflow-x: auto; }
    .date { white-space: nowrap; }
    .details { max-width: 26rem; }
    code { font-size: .8125rem; }
    .vide { text-align: center; padding: 2rem 1rem; opacity: .7; }
    .erreur { color: #b3261e; }
  `,
})
export class Journal {
  private readonly service = inject(JournalService);

  protected readonly colonnes = ['date', 'auteur', 'action', 'entite', 'details'];
  protected readonly auteur = new FormControl('', { nonNullable: true });
  protected readonly action = new FormControl('', { nonNullable: true });
  protected readonly du = new FormControl('', { nonNullable: true });
  protected readonly au = new FormControl('', { nonNullable: true });

  protected readonly donnees = signal<LigneJournal[]>([]);
  protected readonly total = signal(0);
  protected readonly chargement = signal(false);
  protected readonly erreur = signal<string | null>(null);

  protected pageIndex = 0;
  protected taille = 20;
  protected tri: Sort = { active: 'dateAction', direction: 'desc' };

  private readonly declencheur = new Subject<void>();

  constructor() {
    this.declencheur
      .pipe(
        tap(() => { this.chargement.set(true); this.erreur.set(null); }),
        switchMap(() =>
          this.service
            .lister({
              auteur: this.auteur.value, action: this.action.value, du: this.du.value, au: this.au.value,
              page: this.pageIndex, size: this.taille, sort: `${this.tri.active},${this.tri.direction || 'desc'}`,
            })
            .pipe(catchError((e) => { this.erreur.set(messageErreur(e)); return of(null); })),
        ),
        takeUntilDestroyed(),
      )
      .subscribe((page) => {
        this.chargement.set(false);
        if (page) { this.donnees.set(page.contenu); this.total.set(page.total); }
      });

    merge(
      this.auteur.valueChanges.pipe(debounceTime(300), distinctUntilChanged()),
      this.action.valueChanges.pipe(debounceTime(300), distinctUntilChanged()),
      this.du.valueChanges, this.au.valueChanges,
    )
      .pipe(takeUntilDestroyed())
      .subscribe(() => { this.pageIndex = 0; this.declencheur.next(); });

    this.declencheur.next();
  }

  protected changerTri(tri: Sort) {
    this.tri = tri.direction ? tri : { active: 'dateAction', direction: 'desc' };
    this.pageIndex = 0;
    this.declencheur.next();
  }

  protected changerPage(e: PageEvent) {
    this.pageIndex = e.pageIndex;
    this.taille = e.pageSize;
    this.declencheur.next();
  }
}
