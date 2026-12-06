import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { catchError, combineLatest, distinctUntilChanged, map, of, startWith, switchMap, tap } from 'rxjs';
import { EquipementService } from '../../core/api/equipement.service';
import { ProjetService } from '../../core/api/projet.service';
import { ReservationService } from '../../core/api/reservation.service';
import { messageErreur } from '../../core/http/error-message';
import { Disponibilite, Equipement, Projet } from '../../core/models/models';

const JOUR_MS = 864e5;

@Component({
  selector: 'app-reservation-form',
  imports: [
    DatePipe, RouterLink, ReactiveFormsModule, MatFormFieldModule, MatInputModule,
    MatSelectModule, MatButtonModule,
  ],
  template: `
    <main class="page">
      <h1>Nouvelle réservation</h1>

      <div class="deux">
        <form [formGroup]="form" (ngSubmit)="envoyer()" novalidate>
          <mat-form-field appearance="outline">
            <mat-label>Équipement</mat-label>
            <mat-select formControlName="equipementId">
              @for (e of equipements(); track e.id) {
                <mat-option [value]="e.id">{{ e.nom }} ({{ e.laboratoireNom }})</mat-option>
              }
            </mat-select>
            @if (equipement(); as e) {
              <mat-hint>Durée maximale {{ e.dureeMaxHeures }} h, à réserver au moins {{ e.delaiMinPrevenanceHeures }} h à l’avance.</mat-hint>
            }
            <mat-error>Choisissez un équipement.</mat-error>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Projet</mat-label>
            <mat-select formControlName="projetId">
              @for (p of projets(); track p.id) { <mat-option [value]="p.id">{{ p.titre }}</mat-option> }
            </mat-select>
            @if (chargeProjets() && projets().length === 0) {
              <mat-hint>Aucun projet en cours : demandez à votre encadrant de vous ajouter à un projet.</mat-hint>
            }
            <mat-error>Choisissez un projet.</mat-error>
          </mat-form-field>

          <div class="creneau">
            <mat-form-field appearance="outline">
              <mat-label>Début</mat-label>
              <input matInput type="datetime-local" formControlName="debut" />
              <mat-error>Indiquez le début.</mat-error>
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Fin</mat-label>
              <input matInput type="datetime-local" formControlName="fin" />
              <mat-error>Indiquez la fin.</mat-error>
            </mat-form-field>
          </div>

          <mat-form-field appearance="outline">
            <mat-label>Objet de la réservation</mat-label>
            <textarea matInput rows="2" formControlName="objet"></textarea>
            <mat-error>Décrivez brièvement l’usage prévu.</mat-error>
          </mat-form-field>

          @if (erreur()) { <p class="erreur" role="alert">{{ erreur() }}</p> }

          <div class="boutons">
            <a mat-button routerLink="/reservations">Annuler</a>
            <button mat-flat-button type="submit" [disabled]="envoi()">
              {{ envoi() ? 'Envoi…' : 'Envoyer la demande' }}
            </button>
          </div>
        </form>

        <aside class="dispo" aria-live="polite">
          <h2>Disponibilités</h2>
          @if (!dispo()) {
            <p class="aide">Choisissez un équipement et une date de début pour voir les créneaux déjà pris.</p>
          } @else {
            <p class="jour">{{ dispo()!.date | date: 'EEEE d MMMM y' }}</p>
            @if (dispo()!.statut !== 'DISPONIBLE') {
              <p class="alerte">Cet équipement est actuellement indisponible ({{ dispo()!.statut === 'EN_MAINTENANCE' ? 'en maintenance' : 'hors service' }}).</p>
            }
            <div class="barre" role="img" [attr.aria-label]="'Occupation de la journée'">
              @for (s of segments(); track $index) {
                <span class="seg" [class.maint]="s.maintenance" [style.left.%]="s.gauche" [style.width.%]="s.largeur"></span>
              }
              @if (selection(); as sel) {
                <span class="sel" [style.left.%]="sel.gauche" [style.width.%]="sel.largeur"></span>
              }
            </div>
            <div class="heures"><span>0 h</span><span>6 h</span><span>12 h</span><span>18 h</span><span>24 h</span></div>

            @if (dispo()!.occupes.length === 0) {
              <p class="aide">Aucun créneau occupé : l’équipement est libre toute la journée.</p>
            } @else {
              <ul>
                @for (c of dispo()!.occupes; track $index) {
                  <li>
                    {{ c.debut | date: 'HH:mm' }} à {{ c.fin | date: 'HH:mm' }}
                    <small>{{ estMaintenance(c.type) ? 'Maintenance' : 'Réservé' }}</small>
                  </li>
                }
              </ul>
            }
          }
        </aside>
      </div>
    </main>
  `,
  styles: `
    .page { padding: 1.5rem; max-width: 64rem; }
    h1 { margin: 0 0 1.5rem; }
    .deux { display: grid; grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr); gap: 2rem; align-items: start; }
    form { display: flex; flex-direction: column; }
    .creneau { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
    .boutons { display: flex; justify-content: flex-end; gap: .75rem; }
    .erreur { color: #b3261e; margin: 0 0 1rem; }
    .dispo { border: 1px solid color-mix(in srgb, currentColor 18%, transparent); border-radius: .75rem; padding: 1rem 1.25rem; }
    .dispo h2 { margin: 0 0 .5rem; font-size: 1.125rem; }
    .jour { margin: 0 0 .75rem; text-transform: capitalize; }
    .aide { opacity: .7; }
    .alerte { color: #8c1d18; }
    .barre { position: relative; height: 1.75rem; border-radius: .35rem; background: #d7f0dd; overflow: hidden; }
    .seg { position: absolute; top: 0; bottom: 0; background: #c0392b; }
    .seg.maint { background: #d98e04; }
    .sel { position: absolute; top: 2px; bottom: 2px; border: 2px solid #12343b; border-radius: .25rem; background: rgba(18, 52, 59, .18); }
    .heures { display: flex; justify-content: space-between; font-size: .75rem; opacity: .65; margin: .25rem 0 1rem; }
    ul { list-style: none; padding: 0; margin: 0; display: grid; gap: .35rem; }
    small { opacity: .7; margin-left: .5rem; }
    @media (max-width: 800px) { .deux { grid-template-columns: 1fr; } }
  `,
})
export class ReservationForm {
  private readonly equipementService = inject(EquipementService);
  private readonly projetService = inject(ProjetService);
  private readonly service = inject(ReservationService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly snack = inject(MatSnackBar);

  protected readonly equipements = signal<Equipement[]>([]);
  protected readonly projets = signal<Projet[]>([]);
  protected readonly chargeProjets = signal(false);
  protected readonly dispo = signal<Disponibilite | null>(null);
  protected readonly envoi = signal(false);
  protected readonly erreur = signal<string | null>(null);

  protected readonly form = new FormGroup({
    equipementId: new FormControl<number | null>(null, Validators.required),
    projetId: new FormControl<number | null>(null, Validators.required),
    debut: new FormControl('', { nonNullable: true, validators: Validators.required }),
    fin: new FormControl('', { nonNullable: true, validators: Validators.required }),
    objet: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.pattern(/\S/)] }),
  });

  private readonly valeurs = toSignal(this.form.valueChanges, { initialValue: this.form.getRawValue() });

  protected readonly equipement = computed(
    () => this.equipements().find((e) => e.id === this.valeurs().equipementId) ?? null,
  );

  protected readonly segments = computed(() => {
    const d = this.dispo();
    if (!d) return [];
    const jour = new Date(`${d.date}T00:00:00`).getTime();
    return d.occupes.map((c) => {
      const a = Math.max(new Date(c.debut).getTime(), jour);
      const b = Math.min(new Date(c.fin).getTime(), jour + JOUR_MS);
      return {
        gauche: ((a - jour) / JOUR_MS) * 100,
        largeur: Math.max(((b - a) / JOUR_MS) * 100, 0.6),
        maintenance: this.estMaintenance(c.type),
      };
    });
  });

  /** Créneau demandé, tracé sur la barre quand il tombe le jour affiché. */
  protected readonly selection = computed(() => {
    const d = this.dispo();
    const { debut, fin } = this.valeurs();
    if (!d || !debut || !fin) return null;
    const jour = new Date(`${d.date}T00:00:00`).getTime();
    const a = Math.max(new Date(debut).getTime(), jour);
    const b = Math.min(new Date(fin).getTime(), jour + JOUR_MS);
    if (!(b > a)) return null;
    return { gauche: ((a - jour) / JOUR_MS) * 100, largeur: ((b - a) / JOUR_MS) * 100 };
  });

  constructor() {
    this.equipementService
      .lister({ q: '', statut: 'DISPONIBLE', labo: null, page: 0, size: 100, sort: 'nom,asc' })
      .subscribe({
        next: (p) => {
          this.equipements.set(p.contenu);
          // Présélection depuis le catalogue : /reservations/nouvelle?equipementId=3
          const id = Number(this.route.snapshot.queryParamMap.get('equipementId'));
          if (id && p.contenu.some((e) => e.id === id)) this.form.controls.equipementId.setValue(id);
        },
        error: (e) => this.erreur.set(messageErreur(e)),
      });

    this.projetService.lister().subscribe({
      next: (liste) => {
        const jour = new Date().toISOString().slice(0, 10);
        this.projets.set(liste.filter((p) => p.dateDebut <= jour && jour <= p.dateFin));
        this.chargeProjets.set(true);
      },
      error: (e) => this.erreur.set(messageErreur(e)),
    });

    combineLatest([
      this.form.controls.equipementId.valueChanges.pipe(startWith(null)),
      this.form.controls.debut.valueChanges.pipe(startWith('')),
    ])
      .pipe(
        map(([id, debut]) => ({ id, date: debut ? debut.slice(0, 10) : '' })),
        distinctUntilChanged((a, b) => a.id === b.id && a.date === b.date),
        tap(() => this.dispo.set(null)),
        switchMap(({ id, date }) =>
          id && date
            ? this.equipementService.disponibilites(id, date).pipe(catchError(() => of(null)))
            : of(null),
        ),
        takeUntilDestroyed(),
      )
      .subscribe((d) => this.dispo.set(d));
  }

  protected estMaintenance(type: string) { return /maint/i.test(type); }

  protected envoyer() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const v = this.form.getRawValue();
    const debut = new Date(v.debut);
    const fin = new Date(v.fin);
    const eq = this.equipement();
    const heures = (fin.getTime() - debut.getTime()) / 36e5;

    if (!(fin > debut)) return this.erreur.set('La fin doit être postérieure au début.');
    if (eq?.dureeMaxHeures && heures > eq.dureeMaxHeures)
      return this.erreur.set(`La durée maximale pour cet équipement est de ${eq.dureeMaxHeures} h.`);
    if (eq?.delaiMinPrevenanceHeures && debut.getTime() < Date.now() + eq.delaiMinPrevenanceHeures * 36e5)
      return this.erreur.set(`Cet équipement doit être réservé au moins ${eq.delaiMinPrevenanceHeures} h à l’avance.`);

    this.envoi.set(true);
    this.erreur.set(null);
    this.service
      .creer({
        equipementId: v.equipementId!,
        projetId: v.projetId!,
        debut: v.debut,
        fin: v.fin,
        objet: v.objet.trim(),
      })
      .subscribe({
        next: () => {
          this.snack.open('Demande de réservation envoyée.', 'OK', { duration: 3500 });
          this.router.navigate(['/reservations']);
        },
        error: (e) => { this.erreur.set(messageErreur(e)); this.envoi.set(false); },
      });
  }
}
