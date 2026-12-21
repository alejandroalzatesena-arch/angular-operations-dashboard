import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthSession, LoginRequest, LoginResponse, User } from '../models/auth.model';

const STORAGE_KEY = 'ops_dashboard_session';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly _session = signal<AuthSession | null>(this.readSession());
  readonly session = this._session.asReadonly();
  readonly user = computed<User | null>(() => this._session()?.user ?? null);
  readonly token = computed<string | null>(() => this._session()?.token ?? null);
  readonly isAuthenticated = computed(() => !!this._session()?.token);

  login(payload: LoginRequest): Observable<LoginResponse> {
    return this.http
      .post<LoginResponse>(`${environment.apiUrl}${environment.authLoginPath}`, payload)
      .pipe(tap((res) => this.setSession({ token: res.token, user: res.user })));
  }

  logout(notifyExpired = false): void {
    this._session.set(null);
    localStorage.removeItem(STORAGE_KEY);
    const extras = notifyExpired ? { queryParams: { reason: 'expired' } } : undefined;
    void this.router.navigate(['/login'], extras);
  }

  handleSessionExpired(): void {
    // Avoid looping if already on login without session
    if (!this._session()) {
      void this.router.navigate(['/login'], { queryParams: { reason: 'expired' } });
      return;
    }
    this.logout(true);
  }

  getToken(): string | null {
    return this._session()?.token ?? null;
  }

  private setSession(session: AuthSession): void {
    this._session.set(session);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  }

  private readSession(): AuthSession | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as AuthSession;
      if (parsed?.token && parsed?.user?.email) return parsed;
      return null;
    } catch {
      return null;
    }
  }
}
