import { Component, inject } from '@angular/core';
import { AuthService } from '../../core/auth/auth.service';

// Page provisoire : les indicateurs et graphiques viendront à l'étape dashboard.
@Component({
  selector: 'app-dashboard',
  template: `
    <main style="padding: 1.5rem">
      <h1>Bonjour {{ auth.profil()?.prenom }}</h1>
      <p>Votre tableau de bord arrive bientôt.</p>
    </main>
  `,
})
export class Dashboard {
  protected readonly auth = inject(AuthService);
}
