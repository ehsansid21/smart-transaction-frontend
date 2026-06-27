import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UserService } from '../../services/user.service';
import { TransactionService } from '../../services/transaction.service';
import { ToastService } from '../../services/toast.service';
import { User, Transaction } from '../../models/types';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin.component.html',
  styleUrl: './admin.component.css'
})
export class AdminComponent implements OnInit {
  users: User[] = [];
  transactions: Transaction[] = [];
  loadingUsers = true;
  loadingTxns = true;
  activeTab: 'users' | 'transactions' = 'users';

  // Modal properties for permanent delete verification
  showPasskeyModal = false;
  passkeyInput = '';
  passkeyError = '';
  userToDelete: User | null = null;

  constructor(
    private userService: UserService,
    private transactionService: TransactionService,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.loadUsers();
    this.loadTransactions();
  }

  loadUsers(): void {
    this.loadingUsers = true;
    this.userService.getAllUsers().subscribe({
      next: (users) => {
        this.users = users;
        this.loadingUsers = false;
      },
      error: () => {
        this.loadingUsers = false;
        this.toastService.error('Failed to load users');
      }
    });
  }

  txnPage = 0;
  txnSize = 10;
  txnTotalPages = 0;

  loadTransactions(): void {
    this.loadingTxns = true;
    this.transactionService.getAllTransactions(this.txnPage, this.txnSize).subscribe({
      next: (res) => {
        this.transactions = res.content;
        this.txnTotalPages = res.totalPages;
        this.loadingTxns = false;
      },
      error: () => {
        this.loadingTxns = false;
        this.toastService.error('Failed to load transactions');
      }
    });
  }

  nextTxnPage(): void {
    if (this.txnPage < this.txnTotalPages - 1) {
      this.txnPage++;
      this.loadTransactions();
    }
  }

  prevTxnPage(): void {
    if (this.txnPage > 0) {
      this.txnPage--;
      this.loadTransactions();
    }
  }

  deleteUser(user: User): void {
    // REMOVED confirm() to bypass any browser dialog blocking issues
    this.toastService.info(`Deactivating ${user.name}...`);
    console.log(`Attempting to deactivate user: ${user.id}`);

    this.userService.deleteUser(user.id).subscribe({
      next: () => {
        console.log(`Deactivation successful for user: ${user.id}`);
        this.toastService.success(`User ${user.name} deactivated successfully`);
        user.active = false;
      },
      error: (err) => {
        console.error('Deactivate error:', err);
        const msg = err.error?.message || err.error || err.message || `Error ${err.status}: Failed to deactivate user`;
        this.toastService.error(msg);
      }
    });
  }

  activateUser(user: User): void {
    // REMOVED confirm()
    this.toastService.info(`Activating ${user.name}...`);
    console.log(`Attempting to activate user: ${user.id}`);

    this.userService.activateUser(user.id).subscribe({
      next: () => {
        console.log(`Activation successful for user: ${user.id}`);
        this.toastService.success(`User ${user.name} activated successfully`);
        user.active = true;
      },
      error: (err) => {
        console.error('Activate error:', err);
        const msg = err.error?.message || err.error || err.message || `Error ${err.status}: Failed to activate user`;
        this.toastService.error(msg);
      }
    });
  }

  formatDate(timestamp: string): string {
    const date = new Date(timestamp);
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  get totalBalance(): number {
    return this.users.reduce((sum, u) => sum + u.balance, 0);
  }

  confirmPermanentDelete(user: User): void {
    this.userToDelete = user;
    this.showPasskeyModal = true;
    this.passkeyInput = '';
    this.passkeyError = '';
  }

  cancelPermanentDelete(): void {
    this.showPasskeyModal = false;
    this.userToDelete = null;
    this.passkeyInput = '';
    this.passkeyError = '';
  }

  verifyAndPermanentlyDelete(): void {
    if (!this.userToDelete) return;
    if (this.passkeyInput !== 'admin123') {
      this.passkeyError = 'Invalid admin passkey. Please try again.';
      return;
    }

    const userId = this.userToDelete.id;
    const userName = this.userToDelete.name;

    this.userService.permanentlyDeleteUser(userId, this.passkeyInput).subscribe({
      next: () => {
        this.toastService.success(`User ${userName} permanently deleted`);
        this.users = this.users.filter(u => u.id !== userId);
        this.showPasskeyModal = false;
        this.userToDelete = null;
      },
      error: (err) => {
        const msg = err.error?.message || err.error || err.message || 'Failed to permanently delete user';
        this.passkeyError = msg;
      }
    });
  }
}
