import { Routes } from '@angular/router';
import { authGuard } from './core/auth/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login').then((m) => m.Login),
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./features/layout/shell').then((m) => m.Shell),
    children: [
      {
        path: '',
        pathMatch: 'full',
        loadComponent: () => import('./features/dashboard/dashboard').then((m) => m.Dashboard),
      },
      {
        path: 'equipements',
        loadComponent: () => import('./features/equipements/equipements').then((m) => m.Equipements),
      },
      {
        path: 'reservations/nouvelle',
        loadComponent: () => import('./features/reservations/reservation-form').then((m) => m.ReservationForm),
      },
      {
        path: 'reservations',
        loadComponent: () => import('./features/reservations/reservations').then((m) => m.Reservations),
      },
      {
        path: 'projets',
        loadComponent: () => import('./features/projets/projets').then((m) => m.Projets),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
