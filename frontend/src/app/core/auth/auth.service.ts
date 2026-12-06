import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { switchMap, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { LoginRequest, LoginResponse, Profil, Role } from '../models/models';

const TOKEN_KEY = 'equipshare_token';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly api = environment.apiUrl;

  readonly token = signal<string | null>(localStorage.getItem(TOKEN_KEY));
  readonly profil = signal<Profil | null>(null);
  readonly role = computed<Role | null>(() => this.profil()?.role ?? null);

  login(req: LoginRequest) {
    return this.http.post<LoginResponse>(`${this.api}/auth/login`, req).pipe(
      tap((r) => {
        localStorage.setItem(TOKEN_KEY, r.token);
        this.token.set(r.token);
      }),
      switchMap(() => this.loadProfil()),
    );
  }

  loadProfil() {
    return this.http.get<Profil>(`${this.api}/auth/me`).pipe(tap((p) => this.profil.set(p)));
  }

  /** Efface la session sans navigation. */
  clear() {
    localStorage.removeItem(TOKEN_KEY);
    this.token.set(null);
    this.profil.set(null);
  }

  logout() {
    this.clear();
    this.router.navigate(['/login']);
  }

  hasRole(...roles: Role[]): boolean {
    const r = this.role();
    return !!r && roles.includes(r);
  }
}
