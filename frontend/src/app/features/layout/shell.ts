import { BreakpointObserver } from '@angular/cdk/layout';
import { Component, DestroyRef, computed, inject } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { map, timer } from 'rxjs';
import { NotificationService } from '../../core/api/notification.service';
import { AuthService } from '../../core/auth/auth.service';
import { Role } from '../../core/models/models';
import { NotificationsBell } from './notifications-bell';

interface Entree { libelle: string; lien: string; icone: string; roles?: Role[]; }

// Les entrées s'ajoutent ici au fil des écrans ; `roles` absent = tous les profils.
const MENU: Entree[] = [
  { libelle: 'Tableau de bord', lien: '/', icone: 'dashboard' },
  { libelle: 'Équipements', lien: '/equipements', icone: 'precision_manufacturing' },
  { libelle: 'Projets', lien: '/projets', icone: 'folder_open' },
  { libelle: 'Réservations', lien: '/reservations', icone: 'event_available' },
  { libelle: 'Utilisateurs', lien: '/utilisateurs', icone: 'group', roles: ['ADMIN'] },
  { libelle: 'Journal d’audit', lien: '/journal', icone: 'history', roles: ['RESPONSABLE', 'ADMIN'] },
];

const LIBELLES_ROLE: Record<Role, string> = {
  ETUDIANT: 'Étudiant',
  ENCADRANT: 'Encadrant',
  RESPONSABLE: 'Responsable',
  ADMIN: 'Administrateur',
};

@Component({
  selector: 'app-shell',
  imports: [
    RouterOutlet, RouterLink, RouterLinkActive,
    MatSidenavModule, MatToolbarModule, MatListModule, MatIconModule, MatButtonModule,
    NotificationsBell,
  ],
  template: `
    <mat-sidenav-container class="conteneur">
      <mat-sidenav #nav [mode]="mobile() ? 'over' : 'side'" [opened]="!mobile()">
        <div class="marque">EquipShare</div>
        <mat-nav-list>
          @for (e of entrees(); track e.lien) {
            <a mat-list-item [routerLink]="e.lien" routerLinkActive="actif"
               [routerLinkActiveOptions]="{ exact: e.lien === '/' }"
               (click)="mobile() && nav.close()">
              <mat-icon matListItemIcon>{{ e.icone }}</mat-icon>
              <span matListItemTitle>{{ e.libelle }}</span>
            </a>
          }
        </mat-nav-list>
      </mat-sidenav>

      <mat-sidenav-content>
        <mat-toolbar>
          @if (mobile()) {
            <button mat-icon-button (click)="nav.toggle()" aria-label="Ouvrir le menu">
              <mat-icon>menu</mat-icon>
            </button>
          }
          <span class="espace"></span>
          <app-notifications-bell />
          <span class="identite">{{ nom() }}</span>
          <span class="role">{{ roleLibelle() }}</span>
          <button mat-icon-button (click)="auth.logout()" aria-label="Se déconnecter">
            <mat-icon>logout</mat-icon>
          </button>
        </mat-toolbar>
        <router-outlet />
      </mat-sidenav-content>
    </mat-sidenav-container>
  `,
  styles: `
    .conteneur { min-height: 100vh; }
    mat-sidenav { width: 15rem; }
    .marque { padding: 1.25rem 1rem; font-size: 1.25rem; font-weight: 600; }
    .espace { flex: 1; }
    .identite { margin: 0 .75rem 0 .5rem; }
    .role { opacity: .7; font-size: .875rem; margin-right: .5rem; }
    .actif { background: color-mix(in srgb, currentColor 10%, transparent); }
  `,
})
export class Shell {
  protected readonly auth = inject(AuthService);
  private readonly notifications = inject(NotificationService);
  private readonly bp = inject(BreakpointObserver);

  protected readonly mobile = toSignal(
    this.bp.observe('(max-width: 800px)').pipe(map((r) => r.matches)),
    { initialValue: false },
  );
  protected readonly entrees = computed(() =>
    MENU.filter((e) => !e.roles || this.auth.hasRole(...e.roles)),
  );
  protected readonly nom = computed(() => {
    const p = this.auth.profil();
    return p ? `${p.prenom} ${p.nom}` : '';
  });
  protected readonly roleLibelle = computed(() => {
    const r = this.auth.role();
    return r ? LIBELLES_ROLE[r] : '';
  });

  constructor() {
    // Rafraîchissement régulier des notifications (polling toutes les 30 s)
    timer(0, 30_000).pipe(takeUntilDestroyed()).subscribe(() => this.notifications.charger());
    inject(DestroyRef).onDestroy(() => this.notifications.liste.set([]));
  }
}
