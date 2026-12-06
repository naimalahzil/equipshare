import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar } from '@angular/material/snack-bar';
import { EquipementService } from '../../core/api/equipement.service';
import { messageErreur } from '../../core/http/error-message';
import { Equipement, Maintenance } from '../../core/models/models';

@Component({
  selector: 'app-maintenance-dialog',
  imports: [
    ReactiveFormsModule, DatePipe, MatDialogModule, MatButtonModule,
    MatFormFieldModule, MatInputModule,
  ],
  template: `
    <h2 mat-dialog-title>Maintenance : {{ equipement.nom }}</h2>
    <mat-dialog-content>
      <h3>Maintenances planifiées</h3>
      @if (maintenances().length === 0) {
        <p class="vide">Aucune maintenance planifiée pour cet équipement.</p>
      } @else {
        <ul class="liste">
          @for (m of maintenances(); track m.id) {
            <li>
              <strong>{{ m.dateDebut | date: 'dd/MM/yyyy HH:mm' }} → {{ m.dateFin | date: 'dd/MM/yyyy HH:mm' }}</strong>
              <span>{{ m.motif }}</span>
            </li>
          }
        </ul>
      }

      <h3>Planifier une maintenance</h3>
      <p class="info">
        Les réservations qui chevauchent ce créneau seront annulées et leurs demandeurs notifiés.
      </p>
      <form [formGroup]="form" (ngSubmit)="planifier()" novalidate class="grille">
        <mat-form-field appearance="outline">
          <mat-label>Début</mat-label>
          <input matInput type="datetime-local" formControlName="dateDebut" />
          <mat-error>Champ obligatoire.</mat-error>
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Fin</mat-label>
          <input matInput type="datetime-local" formControlName="dateFin" />
          <mat-error>Champ obligatoire.</mat-error>
        </mat-form-field>
        <mat-form-field appearance="outline" class="large">
          <mat-label>Motif</mat-label>
          <input matInput formControlName="motif" />
          <mat-error>Champ obligatoire.</mat-error>
        </mat-form-field>
        @if (erreur()) { <p class="erreur large" role="alert">{{ erreur() }}</p> }
        <button mat-flat-button type="submit" class="large" [disabled]="envoi()">
          {{ envoi() ? 'Planification…' : 'Planifier la maintenance' }}
        </button>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Fermer</button>
    </mat-dialog-actions>
  `,
  styles: `
    h3 { margin: 1rem 0 .5rem; font-size: 1rem; }
    .liste { list-style: none; padding: 0; margin: 0; display: grid; gap: .5rem; }
    .liste li { display: flex; flex-direction: column; }
    .liste span, .info, .vide { opacity: .75; }
    .info { margin: 0 0 1rem; font-size: .875rem; }
    .grille { display: grid; grid-template-columns: 1fr 1fr; column-gap: 1rem; }
    .large { grid-column: 1 / -1; }
    .erreur { color: #b3261e; margin: 0 0 .5rem; }
    @media (max-width: 600px) { .grille { grid-template-columns: 1fr; } }
  `,
})
export class MaintenanceDialog {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(EquipementService);
  private readonly snack = inject(MatSnackBar);
  protected readonly equipement = inject<Equipement>(MAT_DIALOG_DATA);

  protected readonly maintenances = signal<Maintenance[]>([]);
  protected readonly envoi = signal(false);
  protected readonly erreur = signal<string | null>(null);

  protected readonly form = this.fb.nonNullable.group({
    dateDebut: ['', Validators.required],
    dateFin: ['', Validators.required],
    motif: ['', Validators.required],
  });

  constructor() { this.charger(); }

  private charger() {
    this.service.maintenances(this.equipement.id).subscribe({
      next: (m) => this.maintenances.set(m),
      error: (e) => this.erreur.set(messageErreur(e)),
    });
  }

  protected planifier() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const v = this.form.getRawValue();
    if (v.dateFin <= v.dateDebut) {
      this.erreur.set('La date de fin doit être postérieure à la date de début.');
      return;
    }
    this.envoi.set(true);
    this.erreur.set(null);
    this.service.planifier(this.equipement.id, v).subscribe({
      next: () => {
        this.snack.open('Maintenance planifiée.', 'OK', { duration: 3000 });
        this.form.reset();
        this.envoi.set(false);
        this.charger();
      },
      error: (e) => { this.erreur.set(messageErreur(e)); this.envoi.set(false); },
    });
  }
}
