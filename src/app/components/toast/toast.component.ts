import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService, ToastMessage } from '../../services/toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="toast-container">
      <div
        *ngFor="let toast of (toastService.toasts$ | async)"
        class="toast"
        [class.toast-success]="toast.type === 'success'"
        [class.toast-error]="toast.type === 'error'"
        [class.toast-info]="toast.type === 'info'"
        (click)="toastService.dismiss(toast.id)">
        <span class="toast-icon">
          {{ toast.type === 'success' ? '✅' : toast.type === 'error' ? '❌' : 'ℹ️' }}
        </span>
        <span class="toast-message">{{ toast.message }}</span>
        <button class="toast-close" (click)="toastService.dismiss(toast.id)">✕</button>
      </div>
    </div>
  `,
  styles: [`
    .toast-close {
      background: none;
      border: none;
      color: inherit;
      font-size: 0.875rem;
      cursor: pointer;
      opacity: 0.7;
      margin-left: auto;
      padding: 0 4px;
    }
    .toast-close:hover {
      opacity: 1;
    }
    .toast-message {
      flex: 1;
      font-size: 0.875rem;
      font-weight: 500;
    }
    .toast-icon {
      flex-shrink: 0;
    }
  `]
})
export class ToastComponent {
  constructor(public toastService: ToastService) {}
}
