import { formatDate } from '@angular/common';
import { Component, ElementRef, LOCALE_ID, computed, inject, signal } from '@angular/core';
import { MatBadgeModule } from '@angular/material/badge';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { NotificationService } from '../../core/api/notification.service';
import { Notification } from '../../core/models/models';

@Component({
  selector: 'app-notifications-bell',
  imports: [MatIconModule, MatButtonModule, MatBadgeModule],
  host: {
    '(document:click)': 'fermerSiExterieur($event)',
    '(document:keydown.escape)': 'ouvert.set(false)',
  },
  template: `
    <button mat-icon-button (click)="ouvert.set(!ouvert())" aria-haspopup="dialog"
            [attr.aria-expanded]="ouvert()" [attr.aria-label]="libelleBouton()">
      <mat-icon [matBadge]="service.nonLues()" [matBadgeHidden]="service.nonLues() === 0"
                matBadgeColor="warn" matBadgeSize="small" aria-hidden="false">notifications</mat-icon>
    </button>

    @if (ouvert()) {
      <section class="panneau" role="dialog" aria-label="Notifications">
        <header>
          <h2>Notifications</h2>
          @if (service.nonLues() > 0) {
            <button mat-button (click)="toutLire()">Tout marquer comme lu</button>
          }
        </header>

        @if (recentes().length === 0) {
          <p class="vide">Aucune notification pour le moment.</p>
        } @else {
          <ul>
            @for (n of recentes(); track n.id) {
              <li [class.nonlue]="!n.lue">
                <div class="texte">
                  <span>{{ n.message }}</span>
                  <small>{{ depuis(n.date) }}</small>
                </div>
                @if (!n.lue) {
                  <button mat-icon-button (click)="lire(n)" aria-label="Marquer comme lue" title="Marquer comme lue">
                    <mat-icon>done</mat-icon>
                  </button>
                }
              </li>
            }
          </ul>
        }
      </section>
    }
  `,
  styles: `
    :host { position: relative; display: inline-block; }
    .panneau {
      position: absolute; right: 0; top: calc(100% + .25rem); z-index: 1000;
      width: 24rem; max-width: calc(100vw - 1rem); max-height: 28rem; overflow-y: auto;
      background: var(--mat-sys-surface-container, #fff); color: var(--mat-sys-on-surface, #1b1b1f);
      border-radius: .75rem; box-shadow: 0 6px 24px rgba(0, 0, 0, .22);
    }
    header { display: flex; justify-content: space-between; align-items: center; padding: .5rem .75rem .25rem 1rem; }
    h2 { margin: 0; font-size: 1rem; }
    .vide { padding: 1rem; opacity: .7; margin: 0; }
    ul { list-style: none; margin: 0; padding: 0; }
    li { display: flex; align-items: center; justify-content: space-between; gap: .5rem; padding: .6rem .75rem .6rem 1rem; border-top: 1px solid color-mix(in srgb, currentColor 12%, transparent); }
    li.nonlue { background: color-mix(in srgb, var(--mat-sys-primary, #6750a4) 10%, transparent); font-weight: 500; }
    .texte { display: flex; flex-direction: column; gap: .15rem; }
    small { opacity: .65; font-weight: 400; }
  `,
})
export class NotificationsBell {
  protected readonly service = inject(NotificationService);
  private readonly el = inject(ElementRef<HTMLElement>);
  private readonly locale = inject(LOCALE_ID);

  protected readonly ouvert = signal(false);

  protected readonly recentes = computed(() =>
    [...this.service.liste()]
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 15),
  );

  protected libelleBouton() {
    const n = this.service.nonLues();
    return n === 0 ? 'Notifications' : `Notifications, ${n} non lue${n > 1 ? 's' : ''}`;
  }

  protected depuis(iso: string) {
    const minutes = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
    if (minutes < 1) return 'à l’instant';
    if (minutes < 60) return `il y a ${minutes} min`;
    if (minutes < 1440) return `il y a ${Math.floor(minutes / 60)} h`;
    return formatDate(iso, 'dd/MM/yyyy HH:mm', this.locale);
  }

  protected lire(n: Notification) {
    this.service.marquerLue(n.id).subscribe({ error: () => this.service.charger() });
  }

  protected toutLire() {
    this.service.toutMarquerLue().subscribe({
      error: () => this.service.charger(),
    });
  }

  protected fermerSiExterieur(e: Event) {
    if (!this.el.nativeElement.contains(e.target as Node)) this.ouvert.set(false);
  }
}
