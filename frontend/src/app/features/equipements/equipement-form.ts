import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { EquipementService } from '../../core/api/equipement.service';
import { messageErreur } from '../../core/http/error-message';
import { Equipement, Laboratoire, StatutEquipement, Utilisateur } from '../../core/models/models';

@Component({
  selector: 'app-equipement-form',
  imports: [
    ReactiveFormsModule, MatDialogModule, MatButtonModule,
    MatFormFieldModule, MatInputModule, MatSelectModule,
  ],
  template: `
    <h2 mat-dialog-title>{{ equipement ? 'Modifier l’équipement' : 'Ajouter un équipement' }}</h2>
    <form [formGroup]="form" (ngSubmit)="enregistrer()" novalidate>
      <mat-dialog-content class="grille">
        <mat-form-field appearance="outline">
          <mat-label>Nom</mat-label>
          <input matInput formControlName="nom" />
          <mat-error>{{ msg('nom') }}</mat-error>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Référence</mat-label>
          <input matInput formControlName="reference" />
          <mat-error>{{ msg('reference') }}</mat-error>
        </mat-form-field>

        <mat-form-field appearance="outline" class="large">
          <mat-label>Description</mat-label>
          <textarea matInput rows="2" formControlName="description"></textarea>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Statut</mat-label>
          <mat-select formControlName="statut">
            <mat-option value="DISPONIBLE">Disponible</mat-option>
            <mat-option value="EN_MAINTENANCE">En maintenance</mat-option>
            <mat-option value="HORS_SERVICE">Hors service</mat-option>
          </mat-select>
          <mat-error>{{ msg('statut') }}</mat-error>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Laboratoire</mat-label>
          <mat-select formControlName="laboratoireId">
            @for (l of labos(); track l.id) { <mat-option [value]="l.id">{{ l.nom }}</mat-option> }
          </mat-select>
          <mat-error>{{ msg('laboratoireId') }}</mat-error>
        </mat-form-field>

        <mat-form-field appearance="outline" class="large">
          <mat-label>Responsable</mat-label>
          <mat-select formControlName="responsableId">
            @for (r of responsables(); track r.id) {
              <mat-option [value]="r.id">{{ r.prenom }} {{ r.nom }}</mat-option>
            }
          </mat-select>
          <mat-error>{{ msg('responsableId') }}</mat-error>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Durée maximale (heures)</mat-label>
          <input matInput type="number" formControlName="dureeMaxHeures" />
          <mat-error>{{ msg('dureeMaxHeures') }}</mat-error>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Préavis minimum (heures)</mat-label>
          <input matInput type="number" formControlName="delaiMinPrevenanceHeures" />
          <mat-error>{{ msg('delaiMinPrevenanceHeures') }}</mat-error>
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
export class EquipementForm {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(EquipementService);
  private readonly ref = inject(MatDialogRef<EquipementForm, boolean>);
  protected readonly equipement = inject<Equipement | null>(MAT_DIALOG_DATA);

  protected readonly labos = signal<Laboratoire[]>([]);
  protected readonly responsables = signal<Utilisateur[]>([]);
  protected readonly envoi = signal(false);
  protected readonly erreur = signal<string | null>(null);

  protected readonly form = this.fb.group({
    nom: [this.equipement?.nom ?? '', Validators.required],
    reference: [this.equipement?.reference ?? '', Validators.required],
    description: [this.equipement?.description ?? ''],
    statut: [(this.equipement?.statut ?? 'DISPONIBLE') as StatutEquipement, Validators.required],
    dureeMaxHeures: [this.equipement?.dureeMaxHeures ?? (null as number | null), Validators.min(1)],
    delaiMinPrevenanceHeures: [
      this.equipement?.delaiMinPrevenanceHeures ?? (null as number | null), Validators.min(0),
    ],
    laboratoireId: [this.equipement?.laboratoireId ?? (null as number | null), Validators.required],
    responsableId: [this.equipement?.responsableId ?? (null as number | null), Validators.required],
  });

  constructor() {
    this.service.laboratoires().subscribe({ next: (l) => this.labos.set(l) });
    this.service.responsables().subscribe({
      next: (r) => this.responsables.set(r),
      error: (e) => this.erreur.set(messageErreur(e)),
    });
  }

  protected msg(nom: string) {
    const c = this.form.get(nom);
    if (c?.hasError('required')) return 'Champ obligatoire.';
    if (c?.hasError('min')) return 'Valeur trop petite.';
    return '';
  }

  protected enregistrer() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.envoi.set(true);
    this.erreur.set(null);
    const v = this.form.getRawValue();
    const saisie = { ...v, description: v.description ?? '' } as {
      nom: string; reference: string; description: string; statut: StatutEquipement;
      dureeMaxHeures: number | null; delaiMinPrevenanceHeures: number | null;
      laboratoireId: number; responsableId: number;
    };
    const appel = this.equipement
      ? this.service.modifier(this.equipement.id, saisie)
      : this.service.creer(saisie);
    appel.subscribe({
      next: () => this.ref.close(true),
      error: (e) => { this.erreur.set(messageErreur(e)); this.envoi.set(false); },
    });
  }
}
