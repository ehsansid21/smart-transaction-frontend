import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { User } from '../models/types';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private readonly API = '/api';

  constructor(private http: HttpClient) {}

  // GET /users/me — current user profile
  getUserProfile(): Observable<User> {
    return this.http.get<User>(`${this.API}/users/me`);
  }

  // GET /users — admin: list all users
  getAllUsers(): Observable<User[]> {
    return this.http.get<User[]>(`${this.API}/users`);
  }

  // DELETE /users/{id} — admin: deactivate user
  deleteUser(id: number): Observable<string> {
    return this.http.delete(`${this.API}/users/${id}`, { responseType: 'text' });
  }

  // PUT /users/{id}/activate — admin: activate user
  activateUser(id: number): Observable<string> {
    return this.http.put(`${this.API}/users/${id}/activate`, {}, { responseType: 'text' });
  }

  // DELETE /users/{id}/permanent — admin: permanently delete user
  permanentlyDeleteUser(id: number, passkey: string): Observable<string> {
    return this.http.delete(`${this.API}/users/${id}/permanent?passkey=${encodeURIComponent(passkey)}`, { responseType: 'text' });
  }
}
