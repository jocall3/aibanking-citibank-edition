export interface Transaction {
  id: string;
  date: string;
  amount: number;
  category: string;
  description: string;
  type: 'income' | 'expense';
  status: 'completed' | 'pending';
}

export interface Account {
  id: string;
  name: string;
  balance: number;
  type: 'checking' | 'savings' | 'investment';
  accountNumber: string;
}

export interface ApiDefinition {
  id: string;
  name: string;
  version: string;
  status: 'active' | 'inactive';
  endpoints: number;
  lastSync: string;
  isForged?: boolean;
}
