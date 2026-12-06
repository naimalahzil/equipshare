import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Router } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { messageErreur } from '../../core/http/error-message';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  template: `
    <div class="page">
      <section class="intro">
        <h1>EquipShare</h1>
        <p>Réservez les équipements partagés de l'école et suivez votre quota d'heures.</p>
        <ul>
          <li>Imprimante 3D</li>
          <li>Serveur GPU</li>
          <li>Kits IoT et robotique</li>
          <li>Oscilloscopes</li>
          <li>Salles de projet</li>
        </ul>
      </section>

      <section class="panel">
        <form [formGroup]="form" (ngSubmit)="connecter()" novalidate>
          <h2>Connexion</h2>

          <mat-form-field appearance="outline">
            <mat-label>Email</mat-label>
            <input matInput type="email" formControlName="email" autocomplete="username" />
            @if (form.controls.email.hasError('required')) {
              <mat-error>L'email est obligatoire.</mat-error>
            } @else if (form.controls.email.hasError('email')) {
              <mat-error>Saisissez une adresse email valide.</mat-error>
            }
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Mot de passe</mat-label>
            <input matInput type="password" formControlName="motDePasse" autocomplete="current-password" />
            @if (form.controls.motDePasse.hasError('required')) {
              <mat-error>Le mot de passe est obligatoire.</mat-error>
            }
          </mat-form-field>

          @if (erreur()) {
            <p class="erreur" role="alert">{{ erreur() }}</p>
          }

          <button mat-flat-button type="submit" [disabled]="chargement()">
            {{ chargement() ? 'Connexion en cours…' : 'Se connecter' }}
          </button>
        </form>
      </section>
    </div>
  `,
  styles: `
    .page { display: grid; grid-template-columns: 1fr 1fr; min-height: 100vh; }
    .intro { background: #12343b; color: #eaf2f1; padding: 4rem; display: flex; flex-direction: column; justify-content: center; }
    .intro h1 { font-size: 2.75rem; margin: 0 0 1rem; letter-spacing: -0.02em; }
    .intro p { max-width: 28rem; line-height: 1.6; margin: 0 0 2rem; }
    .intro ul { list-style: none; padding: 0; margin: 0; display: grid; gap: .5rem; }
    .intro li { padding-left: 1rem; border-left: 3px solid #5cc2b0; }
    .panel { display: flex; align-items: center; justify-content: center; padding: 2rem; }
    form { display: flex; flex-direction: column; width: min(100%, 22rem); }
    h2 { margin: 0 0 1.5rem; }
    .erreur { color: #b3261e; margin: 0 0 1rem; }
    button { height: 3rem; }
    @media (max-width: 800px) {
      .page { grid-template-columns: 1fr; }
      .intro { padding: 2rem; }
      .intro ul { display: none; }
    }
  `,
})
export class Login {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly chargement = signal(false);
  protected readonly erreur = signal<string | null>(null);

  protected readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    motDePasse: ['', Validators.required],
  });

  protected connecter() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.chargement.set(true);
    this.erreur.set(null);
    this.auth.login(this.form.getRawValue()).subscribe({
      next: () => this.router.navigate(['/']),
      error: (err) => {
        this.auth.clear();
        this.erreur.set(messageErreur(err));
        this.chargement.set(false);
      },
    });
  }
}
