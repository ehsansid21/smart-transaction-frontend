import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Transaction } from '../models/types';

@Injectable({
  providedIn: 'root'
})
export class TransactionService {
  private readonly API = 'http://localhost:8080';

  constructor(private http: HttpClient) {}

  // POST /transaction/transfer — sender is from JWT, body: { receiverEmail, amount, currency }
  transferMoney(receiverEmail: string, amount: number, currency: string = 'INR'): Observable<any> {
    return this.http.post<any>(
      `${this.API}/transaction/transfer`,
      { receiverEmail, amount, currency }
    );
  }

  // GET /transaction/history — paginated and filtered history for logged-in user
  getTransactionHistory(page: number = 0, size: number = 10, startDate?: string, endDate?: string, search?: string): Observable<any> {
    let url = `${this.API}/transaction/history?page=${page}&size=${size}`;
    if (startDate) url += `&startDate=${startDate}T00:00:00`;
    if (endDate) url += `&endDate=${endDate}T23:59:59`;
    if (search) url += `&search=${encodeURIComponent(search)}`;
    return this.http.get<any>(url);
  }

  // GET /transaction/dashboard — unpaginated for dashboard stats
  getDashboardHistory(): Observable<Transaction[]> {
    return this.http.get<Transaction[]>(`${this.API}/transaction/dashboard`);
  }

  // GET /transaction — all transactions (admin, paginated)
  getAllTransactions(page: number = 0, size: number = 10): Observable<any> {
    return this.http.get<any>(`${this.API}/transaction?page=${page}&size=${size}`);
  }

  // POST /transaction/deposit — add funds from system
  depositFunds(amount: number): Observable<Transaction> {
    return this.http.post<Transaction>(`${this.API}/transaction/deposit`, { amount });
  }

  // GET /transaction/rates — live exchange rates
  getExchangeRates(): Observable<any> {
    return this.http.get<any>(`${this.API}/transaction/rates`);
  }
}
