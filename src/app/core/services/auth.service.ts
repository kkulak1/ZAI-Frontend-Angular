import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, catchError, finalize, map, of, tap } from 'rxjs';

const TOKEN_KEY = 'zai.accessToken';
const EXPIRATION_KEY = 'zai.accessTokenExpiration';

interface LoginRequest {
  username: string;
  password: string;
}

interface LoginResponse {
  accessToken: string;
  tokenType: 'Bearer';
  expiresIn: number;
}

interface PasswordChangeRequest {
  currentPassword: string;
  newPassword: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);

  readonly authenticated = signal(false);
  readonly sessionLoading = signal(false);

  constructor() {
    this.refreshSession();
  }

  login(credentials: LoginRequest): Observable<LoginResponse> {
    this.sessionLoading.set(true);

    return this.http.post<LoginResponse>('/api/auth/login', credentials).pipe(
      tap((response) => {
        this.storeSession(response);
        this.authenticated.set(true);
      }),
      finalize(() => this.sessionLoading.set(false)),
    );
  }

  logout(): Observable<void> {
    this.sessionLoading.set(true);

    return this.http.post<void>('/api/auth/logout', {}).pipe(
      finalize(() => {
        this.clearSession();
        this.sessionLoading.set(false);
      }),
    );
  }

  changePassword(
    currentPassword: string,
    newPassword: string,
  ): Observable<void> {
    const request: PasswordChangeRequest = {
      currentPassword,
      newPassword,
    };

    return this.http.put<void>('/api/auth/password', request);
  }

  refreshSession(): boolean {
    this.sessionLoading.set(true);

    const token = this.getStoredToken();
    const expiration = this.getStoredExpiration();
    const valid = Boolean(token && expiration > Date.now());

    this.authenticated.set(valid);
    this.sessionLoading.set(false);
    return valid;
  }

  getAccessToken(): string | null {
    const token = this.getStoredToken();
    const expiration = this.getStoredExpiration();

    if (!token || expiration <= Date.now()) {
      this.clearSession();
      return null;
    }

    return token;
  }

  clearSession(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(EXPIRATION_KEY);
    this.authenticated.set(false);
  }

  verifySession(): Observable<boolean> {
    this.sessionLoading.set(true);
    return of(this.refreshSession()).pipe(
      map((authenticated) => authenticated),
      catchError(() => {
        this.clearSession();
        return of(false);
      }),
      finalize(() => this.sessionLoading.set(false)),
    );
  }

  private storeSession(response: LoginResponse): void {
    const expiration = Date.now() + response.expiresIn * 1000;
    localStorage.setItem(TOKEN_KEY, response.accessToken);
    localStorage.setItem(EXPIRATION_KEY, String(expiration));
  }

  private getStoredToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  private getStoredExpiration(): number {
    return Number(localStorage.getItem(EXPIRATION_KEY) || 0);
  }
}
