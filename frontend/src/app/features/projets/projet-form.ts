import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { ProjetService } from '../../core/api/projet.service';
import { messageErreur } from '../../core/http/error-message';
import { Projet } from '../../core/models/models';

@Component({
  selector: 'app-projet-form',
  imports: [ReactiveFormsModule, MatDialogModule, MatButtonModule, MatFormFieldModule, MatInputModule],
  template: `
    <h2 mat-dialog-title>{{ projet ? 'Modifier le projet' : 'Nouveau projet' }}</h2>
    <form [formGroup]="form" (ngSubmit)="enregistrer()" novalidate>
      <mat-dialog-content class="grille">
        <mat-form-field appearance="outline" class="large">
          <mat-label>Titre</mat-label>
          <input matInput formControlName="titre" />
          <mat-error>{{ msg('titre') }}</mat-error>
        </mat-form-field>
        <mat-form-field appearance="outline" class="large">
          <mat-label>Description</mat-label>
          <textarea matInput rows="3" formControlName="description"></textarea>
          <mat-error>{{ msg('description') }}</mat-error>
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Date de début</mat-label>
          <input matInput type="date" formControlName="dateDebut" />
          <mat-error>{{ msg('dateDebut') }}</mat-error>
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Date de fin</mat-label>
          <input matInput type="date" formControlName="dateFin" />
          <mat-error>{{ msg('dateFin') }}</mat-error>
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Quota d’heures</mat-label>
          <input matInput type="number" formControlName="quotaHeures" />
          <mat-error>{{ msg('quotaHeures') }}</mat-error>
        </mat-form-field>
        @if (erreur()) { <p class="erreur large" role="alert">{{ erreur() }}</p> }
      </mat-dialog-content>
      <mat-dialog-actions align="end">
        <button mat-button type="button" mat-dialog-close>Annuler</button>
        <button mat-flat-button type="submit" [disabled]="envoi()">
          {{ envoi() ? 'Enregistrement…' : 'Enregistrer' }}
        </button>
      </mat-dialog-actions>
    </form>
  `,
  styles: `
    .grille { display: grid; grid-template-columns: 1fr 1fr; column-gap: 1rem; padding-top: .5rem !important; }
    .large { grid-column: 1 / -1; }
    .erreur { color: #b3261e; margin: 0; }
    @media (max-width: 600px) { .grille { grid-template-columns: 1fr; } }
  `,
})
export class ProjetForm {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(ProjetService);
  private readonly ref = inject(MatDialogRef<ProjetForm, boolean>);
  protected readonly projet = inject<Projet | null>(MAT_DIALOG_DATA);

  protected readonly envoi = signal(false);
  protected readonly erreur = signal<string | null>(null);

  protected readonly form = this.fb.nonNullable.group({
    titre: [this.projet?.titre ?? '', Validators.required],
    description: [this.projet?.description ?? '', Validators.maxLength(1000)],
    dateDebut: [this.projet?.dateDebut ?? '', Validators.required],
    dateFin: [this.projet?.dateFin ?? '', Validators.required],
    quotaHeures: [this.projet?.quotaHeures ?? 0, [Validators.required, Validators.min(1)]],
  });

  protected msg(nom: string) {
    const c = this.form.get(nom);
    if (c?.hasError('required')) return 'Champ obligatoire.';
    if (c?.hasError('min')) return 'Le quota doit être supérieur à 0.';
    if (c?.hasError('maxlength')) return 'Maximum 1000 caractères.';
    return '';
  }

  protected enregistrer() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const v = this.form.getRawValue();
    if (v.dateFin < v.dateDebut) {
      this.erreur.set('La date de fin doit être postérieure ou égale à la date de début.');
      return;
    }
    this.envoi.set(true);
    this.erreur.set(null);
    const appel = this.projet ? this.service.modifier(this.projet.id, v) : this.service.creer(v);
    appel.subscribe({
      next: () => this.ref.close(true),
      error: (e) => { this.erreur.set(messageErreur(e)); this.envoi.set(false); },
    });
  }
}
