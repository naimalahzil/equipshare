import { HttpErrorResponse } from '@angular/common/http';

/** Extrait un message lisible d'une erreur HTTP (format exact du backend à confirmer). */
export function messageErreur(err: unknown): string {
  if (err instanceof HttpErrorResponse) {
    if (err.status === 0) return 'Serveur injoignable. Vérifiez que le backend est démarré.';
    const corps = err.error;
    if (typeof corps === 'string' && corps) return corps;
    if (corps && typeof corps === 'object') {
      const v = corps.message ?? corps.erreur ?? corps.error
        ?? Object.values(corps).find((x) => typeof x === 'string');
      if (typeof v === 'string' && v) return v;
    }
    if (err.status === 401) return 'Identifiants incorrects ou session expirée.';
    if (err.status === 403) return "Vous n'avez pas le droit d'effectuer cette action.";
    if (err.status === 404) return 'Élément introuvable.';
  }
  return 'Une erreur est survenue. Réessayez.';
}
