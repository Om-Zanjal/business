import React from 'react';

export type Language = 'en' | 'hi' | 'es';

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  imageUrl: string;
  images?: string[];
  location: string;
  country: string;
  state: string;
  city: string;
  owner: string;
  phone: string;
  detailedAddress: string;
  description: string;
  isUserListing?: boolean;
  available?: boolean;
  createdAt?: string;
}

export interface Order extends Product {
  orderId: string;
  orderDate: string;
  rentalDays: number;
  totalPaid: number;
  status?: 'active' | 'completed' | 'cancelled';
}

export interface Category {
  id: string;
  name: string;
  icon: React.ReactNode;
}

export interface Transaction {
  id: string;
  type: 'rental' | 'payout' | 'reward';
  amount: number;
  commission: number;
  netAmount: number;
  status: 'completed' | 'pending' | 'cancelled';
  date: string;
  item?: string;
  category?: string;
  payoutMethod?: string;
}

export interface ActiveRental {
  id: string;
  item: string;
  category: string;
  dailyRate: number;
  days: number;
  expectedEarnings: number;
  payoutDate: string;
}

export interface PayoutSettings {
  bankName: string;
  accountHolder: string;
  accountLast4: string;
  ifsc: string;
  upiId: string;
  autoPayout: boolean;
}

export interface UserProfile {
  name: string;
  email: string;
  phone?: string;
  city?: string;
  bio?: string;
}

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}
