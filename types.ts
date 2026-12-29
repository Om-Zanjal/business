
import React from 'react';

export type Language = 'en' | 'hi' | 'es';

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  imageUrl: string; // Cover image
  images?: string[]; // All uploaded images
  location: string; // Brief location for cards (e.g., "City, State")
  country: string;
  state: string;
  city: string;
  owner: string; // This is the Shop Name / Person Name
  phone: string;
  detailedAddress: string;
  description: string;
}

export interface Order extends Product {
  orderId: string;
  orderDate: string;
  rentalDays: number;
  totalPaid: number;
}

export interface Category {
  id: string;
  name: string;
  icon: React.ReactNode;
}
