import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
  email = '';
  password = '';
  error = '';
  loading = false;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {
    if (this.authService.isAuthenticated()) {
      this.router.navigate(['/dashboard']);
    }
  }

  login(): void {
    if (!this.email || !this.password) {
      this.error = 'Please fill in all fields';
      return;
    }

    this.loading = true;
    this.error = '';

    this.authService.login(this.email, this.password).subscribe({
      next: () => {
        // After storing token, fetch user profile then navigate
        this.authService.fetchProfile().subscribe({
          next: () => {
            this.loading = false;
            if (this.authService.isAdmin()) {
              this.router.navigate(['/admin']);
            } else {
              this.router.navigate(['/dashboard']);
            }
          },
          error: () => {
            // Profile fetch failed but login succeeded — still navigate
            this.loading = false;
            this.router.navigate(['/dashboard']);
          }
        });
      },
      error: (err) => {
        this.loading = false;
        this.error = this.extractError(err, 'Invalid credentials. Please try again.');
      }
    });
  }

  private extractError(err: any, fallback: string): string {
    if (err.status === 0) return 'Unable to connect to server. Please check if the backend is running.';
    if (typeof err.error === 'string') return err.error;
    if (err.error?.error) return err.error.error;   // { "error": "message" }
    if (err.error?.message) return err.error.message;
    return fallback;
  }
}