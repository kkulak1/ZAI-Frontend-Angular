import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, map, tap } from 'rxjs';

interface LoginRequest {
  username: string;
  password: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  readonly authenticated = signal(false);

  login(credentials: LoginRequest): Observable<unknown> {
    return this.http.post('/auth/login', credentials).pipe(
      tap(() => this.authenticated.set(true)),
    );
  }

  checkSession(): Observable<boolean> {
    return this.http.get('/auth/session').pipe(
      map(() => true),
      tap({
        next: () => this.authenticated.set(true),
        error: () => this.authenticated.set(false),
      }),
    );
  }

  logout(): Observable<unknown> {
    return this.http.post('/auth/logout', {}).pipe(
      tap(() => this.authenticated.set(false)),
    );
  }

  changePassword(currentPassword: string, newPassword: string): Observable<unknown> {
    return this.http.post('/auth/change-password', {
      currentPassword,
      newPassword,
    });
  }
}
