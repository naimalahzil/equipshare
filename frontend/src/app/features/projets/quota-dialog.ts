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
  selector: 'app-quota-dialog',
  imports: [ReactiveFormsModule, MatDialogModule, MatButtonModule, MatFormFieldModule, MatInputModule],
  template: `
    <h2 mat-dialog-title>Quota d’heures : {{ projet.titre }}</h2>
    <form [formGroup]="form" (ngSubmit)="enregistrer()" novalidate>
      <mat-dialog-content>
        <mat-form-field appearance="outline" class="plein">
          <mat-label>Quota d’heures</mat-label>
          <input matInput type="number" formControlName="quotaHeures" />
          <mat-error>Le quota doit être un nombre supérieur à 0.</mat-error>
        </mat-form-field>
        @if (erreur()) { <p class="erreur" role="alert">{{ erreur() }}</p> }
      </mat-dialog-content>
      <mat-dialog-actions align="end">
        <button mat-button type="button" mat-dialog-close>Annuler</button>
        <button mat-flat-button type="submit" [disabled]="envoi()">Enregistrer</button>
      </mat-dialog-actions>
    </form>
  `,
  styles: `.plein { width: 100%; padding-top: .5rem; } .erreur { color: #b3261e; margin: 0; }`,
})
export class QuotaDialog {
  private readonly service = inject(ProjetService);
  private readonly ref = inject(MatDialogRef<QuotaDialog, boolean>);
  protected readonly projet = inject<Projet>(MAT_DIALOG_DATA);

  protected readonly envoi = signal(false);
  protected readonly erreur = signal<string | null>(null);
  protected readonly form = inject(FormBuilder).nonNullable.group({
    quotaHeures: [this.projet.quotaHeures, [Validators.required, Validators.min(1)]],
  });

  protected enregistrer() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.envoi.set(true);
    this.erreur.set(null);
    this.service.modifierQuota(this.projet.id, this.form.getRawValue().quotaHeures).subscribe({
      next: () => this.ref.close(true),
      error: (e) => { this.erreur.set(messageErreur(e)); this.envoi.set(false); },
    });
  }
}
