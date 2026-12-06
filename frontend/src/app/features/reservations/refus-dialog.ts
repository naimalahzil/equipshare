import { Component, inject } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Reservation } from '../../core/models/models';

@Component({
  selector: 'app-refus-dialog',
  imports: [ReactiveFormsModule, MatDialogModule, MatButtonModule, MatFormFieldModule, MatInputModule],
  template: `
    <h2 mat-dialog-title>Refuser la réservation</h2>
    <form (ngSubmit)="envoyer()" novalidate>
      <mat-dialog-content>
        <p>{{ reservation.equipementNom }} pour {{ reservation.demandeurNom }}. Le demandeur sera notifié du motif.</p>
        <mat-form-field appearance="outline" class="plein">
          <mat-label>Motif du refus</mat-label>
          <textarea matInput rows="3" [formControl]="motif"></textarea>
          <mat-error>Le motif est obligatoire.</mat-error>
        </mat-form-field>
      </mat-dialog-content>
      <mat-dialog-actions align="end">
        <button mat-button type="button" mat-dialog-close>Annuler</button>
        <button mat-flat-button type="submit">Refuser</button>
      </mat-dialog-actions>
    </form>
  `,
  styles: `.plein { width: 100%; }`,
})
export class RefusDialog {
  private readonly ref = inject(MatDialogRef<RefusDialog, string>);
  protected readonly reservation = inject<Reservation>(MAT_DIALOG_DATA);
  protected readonly motif = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.pattern(/\S/)],
  });

  protected envoyer() {
    if (this.motif.invalid) { this.motif.markAsTouched(); return; }
    this.ref.close(this.motif.value.trim());
  }
}
