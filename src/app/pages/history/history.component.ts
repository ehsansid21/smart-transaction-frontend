import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TransactionService } from '../../services/transaction.service';
import { Transaction } from '../../models/types';

@Component({
  selector: 'app-history',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './history.component.html',
  styleUrl: './history.component.css'
})
export class HistoryComponent implements OnInit {
  transactions: Transaction[] = [];
  filteredTransactions: Transaction[] = [];
  loading = true;
  activeFilter: 'ALL' | 'CREDIT' | 'DEBIT' = 'ALL';
  currentPage = 0;
  pageSize = 10;
  totalPages = 0;
  totalElements = 0;
  
  // Advanced Filters
  searchQuery = '';
  startDate = '';
  endDate = '';

  constructor(private transactionService: TransactionService) {}

  ngOnInit(): void {
    this.loadHistory();
  }

  loadHistory(): void {
    this.loading = true;
    this.transactionService.getTransactionHistory(this.currentPage, this.pageSize, this.startDate, this.endDate, this.searchQuery).subscribe({
      next: (res) => {
        this.transactions = res.content;
        this.totalPages = res.totalPages;
        this.totalElements = res.totalElements;
        this.applyFilter();
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages - 1) {
      this.currentPage++;
      this.loadHistory();
    }
  }

  prevPage(): void {
    if (this.currentPage > 0) {
      this.currentPage--;
      this.loadHistory();
    }
  }

  setFilter(filter: 'ALL' | 'CREDIT' | 'DEBIT'): void {
    this.activeFilter = filter;
    this.applyFilter();
  }

  applyFilter(): void {
    let result = this.transactions;
    if (this.activeFilter !== 'ALL') {
      result = result.filter(t => t.type === this.activeFilter);
    }
    this.filteredTransactions = result;
  }
  
  triggerAdvancedSearch(): void {
    this.currentPage = 0;
    this.loadHistory();
  }
  
  clearFilters(): void {
    this.searchQuery = '';
    this.startDate = '';
    this.endDate = '';
    this.currentPage = 0;
    this.loadHistory();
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
}
