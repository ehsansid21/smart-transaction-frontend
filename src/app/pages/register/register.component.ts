import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css'
})
export class RegisterComponent {
  name = '';
  email = '';
  password = '';
  confirmPassword = '';
  role = 'USER';
  error = '';
  success = '';
  loading = false;

  // Admin verification properties
  showPasskeyModal = false;
  passkeyInput = '';
  passkeyError = '';
  adminVerified = false;
  passkey = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  register(): void {
    this.error = '';
    this.success = '';

    if (!this.name || !this.email || !this.password || !this.confirmPassword) {
      this.error = 'Please fill in all fields';
      return;
    }

    if (this.password !== this.confirmPassword) {
      this.error = 'Passwords do not match';
      return;
    }

    if (this.password.length < 6) {
      this.error = 'Password must be at least 6 characters';
      return;
    }

    this.loading = true;

    this.authService.register(this.name, this.email, this.password, this.role, this.passkey).subscribe({
      next: (res) => {
        this.loading = false;
        this.success = 'Account created successfully! Redirecting to login...';
        setTimeout(() => this.router.navigate(['/login']), 2000);
      },
      error: (err) => {
        this.loading = false;
        this.error = this.extractError(err, 'Registration failed. Please try again.');
      }
    });
  }

  onRoleChange(newRole: string): void {
    if (newRole === 'ADMIN' && !this.adminVerified) {
      this.showPasskeyModal = true;
      this.passkeyInput = '';
      this.passkeyError = '';
      // Temporarily revert the select dropdown visually while verification is pending
      setTimeout(() => {
        this.role = 'USER';
      });
    } else {
      if (newRole !== 'ADMIN') {
        this.adminVerified = false;
        this.passkey = '';
      }
      this.role = newRole;
    }
  }

  verifyPasskey(): void {
    if (this.passkeyInput === 'admin123') {
      this.adminVerified = true;
      this.role = 'ADMIN';
      this.passkey = this.passkeyInput;
      this.showPasskeyModal = false;
      this.passkeyError = '';
    } else {
      this.passkeyError = 'Invalid admin passkey. Please try again.';
    }
  }

  cancelPasskeyVerification(): void {
    this.showPasskeyModal = false;
    this.role = 'USER';
    this.passkeyInput = '';
    this.passkeyError = '';
  }

  private extractError(err: any, fallback: string): string {
    if (err.status === 0) return 'Unable to connect to server. Please check if the backend is running.';
    if (typeof err.error === 'string') return err.error;
    if (err.error?.error) return err.error.error;
    if (err.error?.message) return err.error.message;
    return fallback;
  }
}
