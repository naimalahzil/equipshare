import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService } from './auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const versApi = req.url.startsWith(environment.apiUrl);
  const estLogin = req.url.endsWith('/auth/login');
  const token = auth.token();

  const requete =
    versApi && token && !estLogin
      ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
      : req;

  return next(requete).pipe(
    catchError((err: HttpErrorResponse) => {
      // Session expirée ou jeton invalide : retour à la connexion
      if (err.status === 401 && versApi && !estLogin) auth.logout();
      return throwError(() => err);
    }),
  );
};
