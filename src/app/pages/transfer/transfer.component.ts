import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TransactionService } from '../../services/transaction.service';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-transfer',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './transfer.component.html',
  styleUrl: './transfer.component.css'
})
export class TransferComponent implements OnInit {
  receiverEmail = '';
  amount: number | null = null;
  selectedCurrency = 'INR';
  currencies = ['INR', 'USD', 'EUR', 'GBP', 'AUD', 'CAD'];
  exchangeRates: any = null;
  loading = false;
  error = '';
  success = '';

  constructor(
    private transactionService: TransactionService,
    private authService: AuthService,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.transactionService.getExchangeRates().subscribe({
      next: (rates) => {
        this.exchangeRates = rates;
      },
      error: (err) => console.error('Failed to load exchange rates', err)
    });
  }

  get equivalentINR(): number | null {
    if (!this.amount || this.selectedCurrency === 'INR' || !this.exchangeRates) {
      return null;
    }
    const rate = this.exchangeRates[this.selectedCurrency];
    if (rate) {
      return this.amount / rate;
    }
    return null;
  }

  transfer(): void {
    this.error = '';
    this.success = '';

    if (!this.receiverEmail || !this.amount) {
      this.error = 'Please fill in all fields';
      return;
    }

    if (this.amount <= 0) {
      this.error = 'Amount must be greater than 0';
      return;
    }

    this.loading = true;

    this.transactionService.transferMoney(this.receiverEmail, this.amount, this.selectedCurrency).subscribe({
      next: (res) => {
        this.loading = false;
        const symbol = this.getCurrencySymbol(this.selectedCurrency);
        this.success = `Successfully sent ${symbol}${this.amount} to ${this.receiverEmail}`;
        this.toastService.success(this.success);
        this.receiverEmail = '';
        this.amount = null;
        // Refresh user balance
        this.authService.fetchProfile().subscribe();
      },
      error: (err) => {
        this.loading = false;
        this.error = this.extractError(err, 'Transfer failed. Please try again.');
        this.toastService.error(this.error);
      }
    });
  }

  private getCurrencySymbol(currency: string): string {
    switch(currency) {
      case 'USD': return '$';
      case 'EUR': return '€';
      case 'GBP': return '£';
      case 'AUD': return 'A$';
      case 'CAD': return 'C$';
      case 'INR': 
      default: return '₹';
    }
  }

  private extractError(err: any, fallback: string): string {
    if (err.status === 0) return 'Unable to connect to server. Please check if the backend is running.';
    if (typeof err.error === 'string') return err.error;
    if (err.error?.error) return err.error.error;
    if (err.error?.message) return err.error.message;
    return fallback;
  }
}
