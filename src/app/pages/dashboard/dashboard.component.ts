import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { TransactionService } from '../../services/transaction.service';
import { User, Transaction } from '../../models/types';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartOptions, ChartType } from 'chart.js';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, BaseChartDirective],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit {
  user: User | null = null;
  recentTransactions: Transaction[] = [];
  totalSent = 0;
  totalReceived = 0;
  transactionCount = 0;
  loading = true;

  // Add Funds Modal State
  isDepositModalOpen = false;
  depositAmount: number | null = null;
  isDepositing = false;
  depositError = '';
  depositSuccess = '';

  // Chart Properties
  public lineChartData: ChartConfiguration<'line'>['data'] = {
    labels: [],
    datasets: [
      {
        data: [],
        label: 'Money Sent',
        fill: true,
        tension: 0.4,
        borderColor: '#EF4444',
        backgroundColor: 'rgba(239, 68, 68, 0.2)'
      },
      {
        data: [],
        label: 'Money Received',
        fill: true,
        tension: 0.4,
        borderColor: '#10B981',
        backgroundColor: 'rgba(16, 185, 129, 0.2)'
      }
    ]
  };
  public lineChartOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: {
        beginAtZero: true,
        grid: { color: 'rgba(255, 255, 255, 0.05)' },
        ticks: { color: 'rgba(255, 255, 255, 0.6)' }
      },
      x: {
        grid: { display: false },
        ticks: { color: 'rgba(255, 255, 255, 0.6)' }
      }
    },
    plugins: {
      legend: { labels: { color: 'rgba(255, 255, 255, 0.8)' } }
    }
  };
  public lineChartLegend = true;

  constructor(
    private authService: AuthService,
    private transactionService: TransactionService
  ) {}

  ngOnInit(): void {
    this.authService.currentUser$.subscribe(user => {
      this.user = user;
    });

    this.transactionService.getDashboardHistory().subscribe({
      next: (txns) => {
        this.recentTransactions = txns.slice(0, 5);
        this.transactionCount = txns.length;
        this.totalSent = txns
          .filter(t => t.type === 'DEBIT')
          .reduce((sum, t) => sum + t.amount, 0);
        this.totalReceived = txns
          .filter(t => t.type === 'CREDIT')
          .reduce((sum, t) => sum + t.amount, 0);
          
        this.processChartData(txns);
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  formatDate(timestamp: string): string {
    const date = new Date(timestamp);
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  private processChartData(txns: Transaction[]): void {
    if (!txns || txns.length === 0) return;

    // Group by date
    const dailyData: { [key: string]: { sent: number, received: number } } = {};
    
    // Sort transactions oldest to newest for the chart timeline
    const sortedTxns = [...txns].sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

    sortedTxns.forEach(txn => {
      const date = new Date(txn.timestamp).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
      if (!dailyData[date]) {
        dailyData[date] = { sent: 0, received: 0 };
      }
      if (txn.type === 'DEBIT') {
        dailyData[date].sent += txn.amount;
      } else {
        dailyData[date].received += txn.amount;
      }
    });

    const labels = Object.keys(dailyData);
    const sentData = labels.map(date => dailyData[date].sent);
    const receivedData = labels.map(date => dailyData[date].received);

    // Reassign reference so chart detects changes
    this.lineChartData = {
      labels: labels,
      datasets: [
        { ...this.lineChartData.datasets[0], data: sentData },
        { ...this.lineChartData.datasets[1], data: receivedData }
      ]
    };
  }

  // --- Deposit Modal Logic ---
  openDepositModal() {
    this.isDepositModalOpen = true;
    this.depositAmount = null;
    this.depositError = '';
    this.depositSuccess = '';
  }

  closeDepositModal() {
    this.isDepositModalOpen = false;
  }

  submitDeposit() {
    if (!this.depositAmount || this.depositAmount <= 0) {
      this.depositError = 'Please enter a valid amount.';
      return;
    }

    this.isDepositing = true;
    this.depositError = '';
    
    this.transactionService.depositFunds(this.depositAmount).subscribe({
      next: () => {
        this.depositSuccess = `Successfully deposited ₹${this.depositAmount}`;
        this.isDepositing = false;
        
        // Refresh dashboard data
        this.authService.fetchProfile().subscribe();
        this.ngOnInit();
        
        setTimeout(() => this.closeDepositModal(), 2000);
      },
      error: (err) => {
        this.depositError = err.error?.error || 'Failed to add funds. Please try again.';
        this.isDepositing = false;
      }
    });
  }
}
