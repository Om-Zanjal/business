import React from 'react';
import {
  Gem, Shirt, Sparkles, Hammer, Ghost, Gift, Book, Monitor,
  Car, Sofa, Plane, UtensilsCrossed, Home, Bed, Gamepad2,
  Users, Baby, Footprints, Music, Refrigerator
} from 'lucide-react';
import { Category, Product, Transaction, ActiveRental, PayoutSettings } from './types';
import dslrCameraImg from '../src/assets/images/product_dslr_camera_1798562489298.jpg';
import electricGuitarImg from '../src/assets/images/product_electric_guitar_1798562489212.jpg';
import mountainEbikeImg from '../src/assets/images/product_mountain_ebike_1798562491062.jpg';
import weddingLehengaImg from '../src/assets/images/product_wedding_lehenga_1798562491050.jpg';
import concreteMixerImg from '../src/assets/images/product_concrete_mixer_1798562491896.jpg';
import modernFarmhouseImg from '../src/assets/images/product_modern_farmhouse_1798562491712.jpg';

export const CATEGORIES: Category[] = [
  { id: 'jewelry', name: 'Jewelry', icon: <Gem size={20} /> },
  { id: 'clothes', name: 'Clothes', icon: <Shirt size={20} /> },
  { id: 'beauty', name: 'Beauty Products', icon: <Sparkles size={20} /> },
  { id: 'tools', name: 'Tools & Construction', icon: <Hammer size={20} /> },
  { id: 'anime', name: 'Anime Accessories', icon: <Ghost size={20} /> },
  { id: 'wedding', name: 'Wedding Accessories', icon: <Gift size={20} /> },
  { id: 'books', name: 'Books', icon: <Book size={20} /> },
  { id: 'electronics', name: 'Electronics', icon: <Monitor size={20} /> },
  { id: 'vehicles', name: 'Vehicles', icon: <Car size={20} /> },
  { id: 'furniture', name: 'Furniture', icon: <Sofa size={20} /> },
  { id: 'travel', name: 'Travel Accessories', icon: <Plane size={20} /> },
  { id: 'utensils', name: 'Utensils', icon: <UtensilsCrossed size={20} /> },
  { id: 'farmhouse', name: 'Farmhouse', icon: <Home size={20} /> },
  { id: 'room', name: 'Room Rent', icon: <Bed size={20} /> },
  { id: 'gaming', name: 'Gaming Products', icon: <Gamepad2 size={20} /> },
  { id: 'workers', name: 'Workers', icon: <Users size={20} /> },
  { id: 'toys', name: 'Toys', icon: <Baby size={20} /> },
  { id: 'footwear', name: 'Footwear', icon: <Footprints size={20} /> },
  { id: 'music', name: 'Musical Instruments', icon: <Music size={20} /> },
  { id: 'appliances', name: 'Home Appliances', icon: <Refrigerator size={20} /> },
];

export const LOCATION_DATA: Record<string, Record<string, string[]>> = {
  USA: {
    California: ['Los Angeles', 'San Francisco', 'San Diego', 'San Jose'],
    'New York': ['New York City', 'Buffalo', 'Rochester', 'Albany'],
    Texas: ['Houston', 'Austin', 'Dallas', 'San Antonio'],
    Florida: ['Miami', 'Orlando', 'Tampa', 'Jacksonville'],
  },
  India: {
    Maharashtra: ['Mumbai', 'Pune', 'Nagpur', 'Nashik'],
    Delhi: ['New Delhi', 'North Delhi', 'South Delhi'],
    Karnataka: ['Bangalore', 'Mysore', 'Hubli', 'Mangalore'],
    Gujarat: ['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot'],
  },
};

export const getCurrencySymbol = (country?: string): string => {
  if (country === 'India') return '₹';
  return '$';
};

export const matchesCategory = (productCategory: string, selectedCategoryId: string): boolean => {
  if (selectedCategoryId === 'all') return true;
  const catObj = CATEGORIES.find(c => c.id === selectedCategoryId);
  const pCat = productCategory.toLowerCase();
  if (catObj && pCat === catObj.name.toLowerCase()) return true;
  return pCat === selectedCategoryId.toLowerCase() || pCat.includes(selectedCategoryId.toLowerCase());
};

const daysAgoISO = (daysAgo: number): string => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().split('T')[0];
};

const daysFromNowISO = (daysAhead: number): string => {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return d.toISOString().split('T')[0];
};

export const DEFAULT_PAYOUT_SETTINGS: PayoutSettings = {
  bankName: 'HDFC Bank',
  accountHolder: 'Marketplace Member',
  accountLast4: '4521',
  ifsc: 'HDFC0001234',
  upiId: 'member@upi',
  autoPayout: false,
};

export const MOCK_TRANSACTIONS: Transaction[] = [
  {
    id: 'tx-1',
    type: 'rental',
    amount: 4500,
    commission: 900,
    netAmount: 3600,
    status: 'completed',
    date: daysAgoISO(0),
    item: 'Professional DSLR Camera',
    category: 'Electronics',
  },
  {
    id: 'tx-2',
    type: 'rental',
    amount: 2400,
    commission: 480,
    netAmount: 1920,
    status: 'completed',
    date: daysAgoISO(1),
    item: 'Mountain E-Bike',
    category: 'Vehicles',
  },
  {
    id: 'tx-3',
    type: 'payout',
    amount: -2500,
    commission: 0,
    netAmount: -2500,
    status: 'completed',
    date: daysAgoISO(2),
    item: 'Bank Withdrawal',
    payoutMethod: 'HDFC Bank **** 4521',
  },
  {
    id: 'tx-4',
    type: 'rental',
    amount: 1500,
    commission: 300,
    netAmount: 1200,
    status: 'pending',
    date: daysAgoISO(3),
    item: 'Camping Tent (4 Person)',
    category: 'Outdoors',
  },
  {
    id: 'tx-5',
    type: 'reward',
    amount: 5,
    commission: 0,
    netAmount: 5,
    status: 'completed',
    date: daysAgoISO(4),
    item: 'Listing Reward',
    category: 'Rewards',
  },
  {
    id: 'tx-6',
    type: 'rental',
    amount: 3200,
    commission: 640,
    netAmount: 2560,
    status: 'completed',
    date: daysAgoISO(10),
    item: 'Vintage Electric Guitar',
    category: 'Musical Instruments',
  },
  {
    id: 'tx-7',
    type: 'rental',
    amount: 6000,
    commission: 1200,
    netAmount: 4800,
    status: 'completed',
    date: daysAgoISO(20),
    item: 'Luxury Wedding Lehenga',
    category: 'Wedding Accessories',
  },
];

export const MOCK_ACTIVE_RENTALS: ActiveRental[] = [
  {
    id: 'AR1',
    item: 'Mountain E-Bike',
    category: 'Vehicles',
    dailyRate: 400,
    days: 5,
    expectedEarnings: 1600,
    payoutDate: daysFromNowISO(2),
  },
  {
    id: 'AR2',
    item: 'Projector 4K',
    category: 'Electronics',
    dailyRate: 800,
    days: 2,
    expectedEarnings: 1280,
    payoutDate: daysFromNowISO(1),
  },
];

export const MOCK_PRODUCTS: Product[] = [
  {
    id: '1',
    name: 'Professional DSLR Camera',
    category: 'Electronics',
    price: 45,
    imageUrl: dslrCameraImg,
    images: [dslrCameraImg],
    location: 'New York City, NY',
    country: 'USA',
    state: 'New York',
    city: 'New York City',
    owner: 'Alex Visuals Shop',
    phone: '+1 555-0123',
    detailedAddress: '42nd St, Manhattan, near Times Square, NY 10036',
    description: 'High-end full-frame DSLR perfect for weekend events and professional shoots. Comes with two sharp zoom lenses and spare battery.',
    available: true,
    createdAt: daysAgoISO(1),
  },
  {
    id: '2',
    name: 'Vintage Electric Guitar',
    category: 'Musical Instruments',
    price: 30,
    imageUrl: electricGuitarImg,
    images: [electricGuitarImg],
    location: 'Brooklyn, NY',
    country: 'USA',
    state: 'New York',
    city: 'New York City',
    owner: 'Sarah Music Co.',
    phone: '+1 555-9876',
    detailedAddress: 'Flatbush Ave, Brooklyn, NY 11217',
    description: 'Classic warm sunburst tone for your next studio session or live gig. Includes hard case and portable amp on request.',
    available: true,
    createdAt: daysAgoISO(2),
  },
  {
    id: '3',
    name: 'Mountain E-Bike',
    category: 'Vehicles',
    price: 25,
    imageUrl: mountainEbikeImg,
    images: [mountainEbikeImg],
    location: 'Los Angeles, CA',
    country: 'USA',
    state: 'California',
    city: 'Los Angeles',
    owner: 'Mike Bike Rentals',
    phone: '+1 555-4433',
    detailedAddress: 'Santa Monica Blvd, Los Angeles, CA 90025',
    description: 'Effortless riding through city streets and mountain trails. Full battery charge and helmet included with every rental.',
    available: true,
    createdAt: daysAgoISO(3),
  },
  {
    id: '4',
    name: 'Luxury Wedding Lehenga',
    category: 'Wedding Accessories',
    price: 3500,
    imageUrl: weddingLehengaImg,
    images: [weddingLehengaImg],
    location: 'Mumbai, MH',
    country: 'India',
    state: 'Maharashtra',
    city: 'Mumbai',
    owner: 'Royal Ethnic Boutique',
    phone: '+91 98765 43210',
    detailedAddress: 'Linking Road, Bandra West, Mumbai 400050',
    description: 'Exquisite crimson and gold embroidered bridal lehenga for weddings and receptions. Professionally dry-cleaned before handover.',
    available: true,
    createdAt: daysAgoISO(4),
  },
  {
    id: '5',
    name: 'Heavy Duty Concrete Mixer',
    category: 'Tools & Construction',
    price: 1200,
    imageUrl: concreteMixerImg,
    images: [concreteMixerImg],
    location: 'Pune, MH',
    country: 'India',
    state: 'Maharashtra',
    city: 'Pune',
    owner: 'Patil Constructions',
    phone: '+91 99887 76655',
    detailedAddress: 'Hadapsar Industrial Area, Pune 411028',
    description: 'Powerful steel-drum mixer engineered for site construction and home renovation projects. Easy tow-bar pickup from the yard.',
    available: true,
    createdAt: daysAgoISO(5),
  },
  {
    id: '6',
    name: 'Modern Farmhouse',
    category: 'Farmhouse',
    price: 500,
    imageUrl: modernFarmhouseImg,
    images: [modernFarmhouseImg],
    location: 'Austin, TX',
    country: 'USA',
    state: 'Texas',
    city: 'Austin',
    owner: 'Green Valley Estates',
    phone: '+1 555-1122',
    detailedAddress: 'Hill Country Rd, Austin, TX 78736',
    description: 'Spacious 4-bedroom stone farmhouse with private pool and lawn. Ideal for weekend getaways, retreats, and private gatherings.',
    available: true,
    createdAt: daysAgoISO(6),
  },
];
