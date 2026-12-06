import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { UtilisateurService } from '../../core/api/utilisateur.service';
import { messageErreur } from '../../core/http/error-message';
import { Role, Utilisateur } from '../../core/models/models';

export const LIBELLES_ROLE: Record<Role, string> = {
  ETUDIANT: 'Étudiant', ENCADRANT: 'Encadrant', RESPONSABLE: 'Responsable', ADMIN: 'Administrateur',
};

@Component({
  selector: 'app-utilisateur-form',
  imports: [ReactiveFormsModule, MatDialogModule, MatButtonModule, MatFormFieldModule, MatInputModule, MatSelectModule],
  template: `
    <h2 mat-dialog-title>{{ utilisateur ? 'Modifier l’utilisateur' : 'Nouvel utilisateur' }}</h2>
    <form [formGroup]="form" (ngSubmit)="enregistrer()" novalidate>
      <mat-dialog-content class="grille">
        <mat-form-field appearance="outline">
          <mat-label>Prénom</mat-label>
          <input matInput formControlName="prenom" />
          <mat-error>{{ msg('prenom') }}</mat-error>
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Nom</mat-label>
          <input matInput formControlName="nom" />
          <mat-error>{{ msg('nom') }}</mat-error>
        </mat-form-field>
        <mat-form-field appearance="outline" class="large">
          <mat-label>Email</mat-label>
          <input matInput type="email" formControlName="email" autocomplete="off" />
          <mat-error>{{ msg('email') }}</mat-error>
        </mat-form-field>
        <mat-form-field appearance="outline" class="large">
          <mat-label>Rôle</mat-label>
          <mat-select formControlName="role">
            @for (r of roles; track r) { <mat-option [value]="r">{{ libelle(r) }}</mat-option> }
          </mat-select>
          <mat-error>{{ msg('role') }}</mat-error>
        </mat-form-field>
        @if (!utilisateur) {
          <mat-form-field appearance="outline" class="large">
            <mat-label>Mot de passe initial</mat-label>
            <input matInput type="password" formControlName="motDePasse" autocomplete="new-password" />
            <mat-hint>8 caractères minimum</mat-hint>
            <mat-error>{{ msg('motDePasse') }}</mat-error>
          </mat-form-field>
        }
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
export class UtilisateurForm {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(UtilisateurService);
  private readonly ref = inject(MatDialogRef<UtilisateurForm, boolean>);
  protected readonly utilisateur = inject<Utilisateur | null>(MAT_DIALOG_DATA);

  protected readonly roles: Role[] = ['ETUDIANT', 'ENCADRANT', 'RESPONSABLE', 'ADMIN'];
  protected readonly envoi = signal(false);
  protected readonly erreur = signal<string | null>(null);

  protected readonly form = this.fb.nonNullable.group({
    prenom: [this.utilisateur?.prenom ?? '', Validators.required],
    nom: [this.utilisateur?.nom ?? '', Validators.required],
    email: [this.utilisateur?.email ?? '', [Validators.required, Validators.email]],
    role: [(this.utilisateur?.role ?? 'ETUDIANT') as Role, Validators.required],
    motDePasse: ['', this.utilisateur ? [] : [Validators.required, Validators.minLength(8)]],
  });

  protected libelle(r: Role) { return LIBELLES_ROLE[r]; }

  protected msg(nom: string) {
    const c = this.form.get(nom);
    if (c?.hasError('required')) return 'Champ obligatoire.';
    if (c?.hasError('email')) return 'Saisissez une adresse email valide.';
    if (c?.hasError('minlength')) return 'Au moins 8 caractères.';
    return '';
  }

  protected enregistrer() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.envoi.set(true);
    this.erreur.set(null);
    const v = this.form.getRawValue();
    const appel = this.utilisateur
      ? this.service.modifier(this.utilisateur.id, v)
      : this.service.creer(v);
    appel.subscribe({
      next: () => this.ref.close(true),
      error: (e) => { this.erreur.set(messageErreur(e)); this.envoi.set(false); },
    });
  }
}
