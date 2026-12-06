import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { Role } from '../models/models';
import { AuthService } from './auth.service';

/** Exige une session valide ; recharge le profil après un rafraîchissement de page. */
export const authGuard: CanActivateFn = async () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (!auth.token()) return router.createUrlTree(['/login']);
  if (!auth.profil()) {
    try {
      await firstValueFrom(auth.loadProfil());
    } catch {
      auth.clear();
      return router.createUrlTree(['/login']);
    }
  }
  return true;
};

/** À placer après authGuard : limite une route à certains rôles (le backend reste l'autorité). */
export const roleGuard =
  (...roles: Role[]): CanActivateFn =>
  () => {
    const auth = inject(AuthService);
    return auth.hasRole(...roles) ? true : inject(Router).createUrlTree(['/']);
  };
