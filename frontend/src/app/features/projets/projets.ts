import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ProjetService } from '../../core/api/projet.service';
import { AuthService } from '../../core/auth/auth.service';
import { messageErreur } from '../../core/http/error-message';
import { Projet } from '../../core/models/models';
import { MembresDialog } from './membres-dialog';
import { ProjetForm } from './projet-form';
import { QuotaDialog } from './quota-dialog';

@Component({
  selector: 'app-projets',
  imports: [DatePipe, MatButtonModule, MatIconModule, MatProgressBarModule],
  template: `
    <main class="page">
      <div class="entete">
        <h1>Projets</h1>
        @if (estEncadrant()) {
          <button mat-flat-button (click)="ouvrirFormulaire()">
            <mat-icon>add</mat-icon> Nouveau projet
          </button>
        }
      </div>

      @if (chargement()) { <mat-progress-bar mode="indeterminate" /> }
      @if (erreur()) { <p class="erreur" role="alert">{{ erreur() }}</p> }

      @if (!chargement() && !erreur() && projets().length === 0) {
        <p class="vide">
          @if (estEncadrant()) {
            Vous n’avez pas encore de projet. Créez-en un pour permettre à vos étudiants de réserver.
          } @else {
            Vous n’êtes membre d’aucun projet. Demandez à votre encadrant de vous y ajouter.
          }
        </p>
      }

      <div class="cartes">
        @for (p of projets(); track p.id) {
          <article class="carte">
            <header>
              <h2>{{ p.titre }}</h2>
              <span [class]="'etat ' + etat(p)">{{ libelleEtat(p) }}</span>
            </header>
            @if (p.description) { <p class="description">{{ p.description }}</p> }
            <dl>
              <div><dt>Période</dt><dd>{{ p.dateDebut | date: 'dd/MM/yyyy' }} au {{ p.dateFin | date: 'dd/MM/yyyy' }}</dd></div>
              <div><dt>Quota</dt><dd>{{ p.quotaHeures }} h</dd></div>
              <div>
                <dt>Membres ({{ p.membres.length }})</dt>
                <dd>{{ noms(p) }}</dd>
              </div>
            </dl>
            <footer>
              @if (estProprietaire(p)) {
                <button mat-stroked-button (click)="ouvrirFormulaire(p)"><mat-icon>edit</mat-icon> Modifier</button>
                <button mat-stroked-button (click)="ouvrirMembres(p)"><mat-icon>group</mat-icon> Membres</button>
              }
              @if (peutModifierQuota()) {
                <button mat-stroked-button (click)="ouvrirQuota(p)"><mat-icon>schedule</mat-icon> Quota</button>
              }
            </footer>
          </article>
        }
      </div>
    </main>
  `,
  styles: `
    .page { padding: 1.5rem; }
    .entete { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; margin-bottom: 1rem; }
    h1 { margin: 0; }
    .vide { opacity: .7; padding: 2rem 0; }
    .erreur { color: #b3261e; }
    .cartes { display: grid; grid-template-columns: repeat(auto-fill, minmax(21rem, 1fr)); gap: 1rem; }
    .carte { border: 1px solid color-mix(in srgb, currentColor 18%, transparent); border-radius: .75rem; padding: 1rem 1.25rem; display: flex; flex-direction: column; gap: .5rem; }
    header { display: flex; justify-content: space-between; align-items: start; gap: .5rem; }
    h2 { margin: 0; font-size: 1.125rem; }
    .description { margin: 0; opacity: .8; }
    dl { margin: 0; display: grid; gap: .35rem; }
    dl div { display: grid; grid-template-columns: 8rem 1fr; gap: .5rem; }
    dt { opacity: .65; }
    dd { margin: 0; }
    footer { display: flex; flex-wrap: wrap; gap: .5rem; margin-top: auto; padding-top: .5rem; }
    .encours { background: #d7f0dd; color: #1b5e2f; }
    .termine { background: #e5e5e5; color: #444; }
    .avenir { background: #dbe7fb; color: #1d3b72; }
    .etat { font-size: .8125rem; padding: .15rem .6rem; border-radius: 1rem; white-space: nowrap; }
  `,
})
export class Projets {
  private readonly service = inject(ProjetService);
  private readonly auth = inject(AuthService);
  private readonly dialog = inject(MatDialog);
  private readonly snack = inject(MatSnackBar);

  protected readonly projets = signal<Projet[]>([]);
  protected readonly chargement = signal(false);
  protected readonly erreur = signal<string | null>(null);

  protected readonly estEncadrant = computed(() => this.auth.hasRole('ENCADRANT'));
  protected readonly peutModifierQuota = computed(() => this.auth.hasRole('RESPONSABLE', 'ADMIN'));

  constructor() { this.charger(); }

  private charger() {
    this.chargement.set(true);
    this.erreur.set(null);
    this.service.lister().subscribe({
      next: (p) => { this.projets.set(p); this.chargement.set(false); },
      error: (e) => { this.erreur.set(messageErreur(e)); this.chargement.set(false); },
    });
  }

  protected estProprietaire(p: Projet) {
    return this.estEncadrant() && p.encadrantId === this.auth.profil()?.id;
  }

  protected noms(p: Projet) {
    return p.membres.length ? p.membres.map((m) => `${m.prenom} ${m.nom}`).join(', ') : 'Aucun membre';
  }

  protected etat(p: Projet) {
    const jour = new Date().toISOString().slice(0, 10);
    if (jour < p.dateDebut) return 'avenir';
    if (jour > p.dateFin) return 'termine';
    return 'encours';
  }

  protected libelleEtat(p: Projet) {
    return { avenir: 'À venir', encours: 'En cours', termine: 'Terminé' }[this.etat(p)];
  }

  protected ouvrirFormulaire(p?: Projet) {
    this.dialog
      .open<ProjetForm, Projet | null, boolean>(ProjetForm, { data: p ?? null, width: '600px', maxWidth: '95vw' })
      .afterClosed()
      .subscribe((ok) => {
        if (!ok) return;
        this.snack.open(p ? 'Projet modifié.' : 'Projet créé.', 'OK', { duration: 3000 });
        this.charger();
      });
  }

  protected ouvrirMembres(p: Projet) {
    this.dialog
      .open(MembresDialog, { data: p, width: '520px', maxWidth: '95vw' })
      .afterClosed()
      .subscribe(() => this.charger());
  }

  protected ouvrirQuota(p: Projet) {
    this.dialog
      .open<QuotaDialog, Projet, boolean>(QuotaDialog, { data: p, width: '420px', maxWidth: '95vw' })
      .afterClosed()
      .subscribe((ok) => {
        if (!ok) return;
        this.snack.open('Quota modifié.', 'OK', { duration: 3000 });
        this.charger();
      });
  }
}
