export interface User {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'cashier';
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface Product {
  id: number;
  code: string;
  name: string;
  price: number;
  stock: number;
  status: 'active' | 'inactive';
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Transaction {
  id: number;
  transaction_number: string;
  user_id: number;
  total: number;
  payment: number;
  change: number;
  status: string;
  transaction_date: string;
}

export interface DashboardSummary {
  total_sales_today: number;
  total_transactions_today: number;
  total_products: number;
}
