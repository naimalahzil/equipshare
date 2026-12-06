import { Component, computed, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Observable } from 'rxjs';
import { ProjetService } from '../../core/api/projet.service';
import { messageErreur } from '../../core/http/error-message';
import { Projet, Utilisateur } from '../../core/models/models';

@Component({
  selector: 'app-membres-dialog',
  imports: [
    ReactiveFormsModule, MatDialogModule, MatButtonModule, MatFormFieldModule,
    MatSelectModule, MatIconModule,
  ],
  template: `
    <h2 mat-dialog-title>Membres : {{ projet().titre }}</h2>
    <mat-dialog-content>
      @if (projet().membres.length === 0) {
        <p class="vide">Ce projet n’a pas encore de membre. Ajoutez des étudiants ci-dessous.</p>
      } @else {
        <ul class="liste">
          @for (m of projet().membres; track m.id) {
            <li>
              <span>{{ m.prenom }} {{ m.nom }} <small>{{ m.email }}</small></span>
              <button mat-icon-button (click)="retirer(m)" [disabled]="occupe()"
                      [attr.aria-label]="'Retirer ' + m.prenom + ' ' + m.nom" title="Retirer du projet">
                <mat-icon>person_remove</mat-icon>
              </button>
            </li>
          }
        </ul>
      }

      <div class="ajout">
        <mat-form-field appearance="outline">
          <mat-label>Ajouter un étudiant</mat-label>
          <mat-select [formControl]="choix">
            @for (e of disponibles(); track e.id) {
              <mat-option [value]="e.id">{{ e.prenom }} {{ e.nom }}</mat-option>
            }
          </mat-select>
          @if (disponibles().length === 0) {
            <mat-hint>Aucun autre étudiant à ajouter.</mat-hint>
          }
        </mat-form-field>
        <button mat-flat-button (click)="ajouter()" [disabled]="!choix.value || occupe()">Ajouter</button>
      </div>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Fermer</button>
    </mat-dialog-actions>
  `,
  styles: `
    .liste { list-style: none; padding: 0; margin: 0 0 1rem; }
    .liste li { display: flex; justify-content: space-between; align-items: center; padding: .25rem 0; }
    small { display: block; opacity: .65; }
    .vide { opacity: .75; }
    .ajout { display: flex; gap: 1rem; align-items: center; padding-top: .5rem; }
    .ajout mat-form-field { flex: 1; }
  `,
})
export class MembresDialog {
  private readonly service = inject(ProjetService);
  private readonly snack = inject(MatSnackBar);

  protected readonly projet = signal<Projet>(inject<Projet>(MAT_DIALOG_DATA));
  private readonly etudiants = signal<Utilisateur[]>([]);
  protected readonly occupe = signal(false);
  protected readonly choix = new FormControl<number | null>(null);

  protected readonly disponibles = computed(() => {
    const ids = new Set(this.projet().membres.map((m) => m.id));
    return this.etudiants().filter((e) => !ids.has(e.id));
  });

  constructor() {
    this.service.etudiants().subscribe({
      next: (e) => this.etudiants.set(e),
      error: (err) => this.snack.open(messageErreur(err), 'Fermer', { duration: 6000 }),
    });
  }

  protected ajouter() {
    const id = this.choix.value;
    if (id !== null) this.appliquer(this.service.ajouterMembre(this.projet().id, id), 'Membre ajouté.');
  }

  protected retirer(m: Utilisateur) {
    this.appliquer(this.service.retirerMembre(this.projet().id, m.id), 'Membre retiré.');
  }

  private appliquer(appel: Observable<Projet>, succes: string) {
    this.occupe.set(true);
    appel.subscribe({
      next: (p) => {
        this.projet.set(p);
        this.choix.reset();
        this.occupe.set(false);
        this.snack.open(succes, 'OK', { duration: 3000 });
      },
      error: (err) => {
        this.occupe.set(false);
        this.snack.open(messageErreur(err), 'Fermer', { duration: 6000 });
      },
    });
  }
}
