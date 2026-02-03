// Types partagés entre les applications

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'SUPER_ADMIN' | 'COMPANY_OWNER' | 'STAFF';
  company?: Company;
}

export interface Company {
  id: string;
  name: string;
  slug: string;
  email: string;
  logo?: string;
  primaryColor: string;
  secondaryColor: string;
  features?: CompanyFeature;
}

export interface CompanyFeature {
  dashboard: boolean;
  aiModules: boolean;
  alerts: boolean;
  reports: boolean;
  payments: boolean;
  export: boolean;
}

export interface Product {
  id: string;
  name: string;
  code: string;
  category?: string;
  purchasePrice: number;
  sellingPrice: number;
  currentStock: number;
  minStock: number;
}

export interface Sale {
  id: string;
  saleNumber: string;
  totalAmount: number;
  finalAmount: number;
  createdAt: string;
  items: SaleItem[];
}

export interface SaleItem {
  id: string;
  product: Product;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}
