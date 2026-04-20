export interface User {
  id: number;
  name: string;
  email: string;
  role: 'USER' | 'ADMIN';
  balance: number;
  active: boolean;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface Transaction {
  id: number;
  senderName: string;
  receiverName: string;
  senderEmail: string;
  receiverEmail: string;
  amount: number;
  timestamp: string;
  type: 'CREDIT' | 'DEBIT';
}
