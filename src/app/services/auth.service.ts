import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, BehaviorSubject } from 'rxjs';
import { Router } from '@angular/router';
import { User } from '../models/types';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly API = '/api';
  private currentUserSubject = new BehaviorSubject<User | null>(null);

  currentUser$ = this.currentUserSubject.asObservable();
  isLoggedIn = signal(false);

  constructor(private http: HttpClient, private router: Router) {
    this.loadUserFromStorage();
  }

  private loadUserFromStorage(): void {
    const token = localStorage.getItem('transman_auth_token');
    const userJson = localStorage.getItem('user_data');
    if (token && userJson) {
      try {
        const user: User = JSON.parse(userJson);
        this.currentUserSubject.next(user);
        this.isLoggedIn.set(true);
      } catch {
        this.logout();
      }
    }
  }

  login(email: string, password: string): Observable<string> {
    // Backend returns a plain JWT string
    return this.http.post(
      `${this.API}/auth/login`,
      { email, password },
      { responseType: 'text' }
    ).pipe(
      tap((token: string) => {
        localStorage.setItem('transman_auth_token', token);
        this.isLoggedIn.set(true);
      })
    );
  }

  register(name: string, email: string, password: string, role: string = 'USER', passkey?: string): Observable<string> {
    return this.http.post(
      `${this.API}/auth/register`,
      { name, email, password, role, passkey },
      { responseType: 'text' }
    );
  }

  fetchProfile(): Observable<User> {
    // GET /users/me — returns UserResponseDTO
    return this.http.get<User>(`${this.API}/users/me`).pipe(
      tap(user => {
        localStorage.setItem('user_data', JSON.stringify(user));
        this.currentUserSubject.next(user);
      })
    );
  }

  logout(): void {
    localStorage.removeItem('transman_auth_token');
    localStorage.removeItem('user_data');
    this.currentUserSubject.next(null);
    this.isLoggedIn.set(false);
    this.router.navigate(['/login']);
  }

  getToken(): string | null {
    return localStorage.getItem('transman_auth_token');
  }

  getUser(): User | null {
    return this.currentUserSubject.value;
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  isAdmin(): boolean {
    const user = this.getUser();
    return user?.role === 'ADMIN';
  }
}