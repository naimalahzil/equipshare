import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from '../../core/auth/auth.service';

// Page provisoire : confirme que la connexion et le profil fonctionnent.
@Component({
  selector: 'app-dashboard',
  imports: [MatButtonModule],
  template: `
    <main style="padding: 2rem; max-width: 40rem">
      <h1>Bonjour {{ auth.profil()?.prenom }}</h1>
      <p>Connecté en tant que {{ auth.profil()?.role }} ({{ auth.profil()?.email }}).</p>
      <button mat-stroked-button (click)="auth.logout()">Se déconnecter</button>
    </main>
  `,
})
export class Dashboard {
  protected readonly auth = inject(AuthService);
}
