import { Component, DestroyRef, ElementRef, computed, effect, inject, input, viewChild } from '@angular/core';
import { Chart, ChartConfiguration, registerables } from 'chart.js';

Chart.register(...registerables);

export interface Serie { label: string; data: number[]; }

const PALETTE = ['#12343b', '#5cc2b0', '#b0398a', '#e0a030', '#6a5acd', '#c0392b', '#2e8b57'];

/** Petit composant autour de Chart.js (barres ou anneau). */
@Component({
  selector: 'app-graphique',
  template: `
    <figure>
      <figcaption>{{ titre() }}</figcaption>
      <div class="zone">
        <canvas #c role="img" [attr.aria-label]="resume()"></canvas>
      </div>
    </figure>
  `,
  styles: `
    figure { margin: 0; }
    figcaption { font-weight: 600; margin-bottom: .75rem; }
    .zone { position: relative; height: 18rem; }
  `,
})
export class Graphique {
  readonly titre = input('');
  readonly type = input<'bar' | 'doughnut'>('bar');
  readonly labels = input.required<string[]>();
  readonly series = input.required<Serie[]>();

  private readonly canvas = viewChild<ElementRef<HTMLCanvasElement>>('c');
  private chart?: Chart;

  protected readonly resume = computed(() => {
    const l = this.labels();
    const detail = this.series()
      .map((s) => `${s.label} : ${l.map((x, i) => `${x} ${s.data[i]}`).join(', ')}`)
      .join(' ; ');
    return `${this.titre()}. ${detail}`;
  });

  constructor() {
    effect(() => {
      const el = this.canvas()?.nativeElement;
      if (!el) return;
      const type = this.type();
      const labels = this.labels();
      const series = this.series();

      this.chart?.destroy();
      this.chart = new Chart(el, {
        type,
        data: {
          labels,
          datasets: series.map((s, i) => ({
            label: s.label,
            data: s.data,
            backgroundColor:
              type === 'doughnut' ? labels.map((_, j) => PALETTE[j % PALETTE.length]) : PALETTE[i % PALETTE.length],
            borderRadius: type === 'bar' ? 4 : 0,
          })),
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: series.length > 1 || type === 'doughnut' } },
          scales: type === 'bar' ? { y: { beginAtZero: true } } : {},
        },
      } as ChartConfiguration);
    });
    inject(DestroyRef).onDestroy(() => this.chart?.destroy());
  }
}
