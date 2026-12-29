
import React from 'react';
import { 
  Gem, Shirt, Sparkles, Hammer, Ghost, Gift, Book, Monitor, 
  Car, Sofa, Plane, UtensilsCrossed, Home, Bed, Gamepad2, 
  Users, Baby, Footprints, Music, Refrigerator 
} from 'lucide-react';
import { Category, Product } from './types';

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
  "USA": {
    "California": ["Los Angeles", "San Francisco", "San Diego", "San Jose"],
    "New York": ["New York City", "Buffalo", "Rochester", "Albany"],
    "Texas": ["Houston", "Austin", "Dallas", "San Antonio"],
    "Florida": ["Miami", "Orlando", "Tampa", "Jacksonville"]
  },
  "India": {
    "Maharashtra": ["Mumbai", "Pune", "Nagpur", "Nashik"],
    "Delhi": ["New Delhi", "North Delhi", "South Delhi"],
    "Karnataka": ["Bangalore", "Mysore", "Hubli", "Mangalore"],
    "Gujarat": ["Ahmedabad", "Surat", "Vadodara", "Rajkot"]
  }
};

export const MOCK_PRODUCTS: Product[] = [
  {
    id: '1',
    name: 'Professional DSLR Camera',
    category: 'Electronics',
    price: 45,
    imageUrl: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&q=80&w=800',
    images: [
      'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1512790182412-b19e6d12bf45?auto=format&fit=crop&q=80&w=800'
    ],
    location: 'New York City, NY',
    country: 'USA',
    state: 'New York',
    city: 'New York City',
    owner: 'Alex Visuals Shop',
    phone: '+1 555-0123',
    detailedAddress: '42nd St, Manhattan, near Times Square, NY 10036',
    description: 'High-end DSLR perfect for weekend events and professional shoots. Comes with two lenses.'
  },
  {
    id: '2',
    name: 'Vintage Electric Guitar',
    category: 'Musical Instruments',
    price: 30,
    imageUrl: 'https://images.unsplash.com/photo-1550291652-6ea9114a47b1?auto=format&fit=crop&q=80&w=800',
    images: [
      'https://images.unsplash.com/photo-1550291652-6ea9114a47b1?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1485672348391-f3b1479601d3?auto=format&fit=crop&q=80&w=800'
    ],
    location: 'Brooklyn, NY',
    country: 'USA',
    state: 'New York',
    city: 'New York City',
    owner: 'Sarah Music Co.',
    phone: '+1 555-9876',
    detailedAddress: 'Flatbush Ave, Brooklyn, NY 11217',
    description: 'Classic sound for your next studio session. Includes a portable amp if needed.'
  },
  {
    id: '3',
    name: 'Mountain E-Bike',
    category: 'Vehicles',
    price: 25,
    imageUrl: 'https://images.unsplash.com/photo-1593764592116-bfb2a97c642a?auto=format&fit=crop&q=80&w=800',
    images: [
      'https://images.unsplash.com/photo-1593764592116-bfb2a97c642a?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1532298229144-0ee0c9e9ad58?auto=format&fit=crop&q=80&w=800'
    ],
    location: 'Los Angeles, CA',
    country: 'USA',
    state: 'California',
    city: 'Los Angeles',
    owner: 'Mike Bike Rentals',
    phone: '+1 555-4433',
    detailedAddress: 'Santa Monica Blvd, Los Angeles, CA 90025',
    description: 'Effortless riding through the city trails. Full battery included.'
  },
  {
    id: '4',
    name: 'Luxury Wedding Lehenga',
    category: 'Wedding Accessories',
    price: 150,
    imageUrl: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&q=80&w=800',
    images: [
      'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1583391733956-6c78276477e2?auto=format&fit=crop&q=80&w=800'
    ],
    location: 'Mumbai, MH',
    country: 'India',
    state: 'Maharashtra',
    city: 'Mumbai',
    owner: 'Royal Ethnic Boutique',
    phone: '+91 98765 43210',
    detailedAddress: 'Linking Road, Bandra West, Mumbai 400050',
    description: 'Exquisite designer piece for weddings. Perfectly maintained.'
  },
  {
    id: '5',
    name: 'Heavy Duty Concrete Mixer',
    category: 'Tools & Construction',
    price: 80,
    imageUrl: 'https://images.unsplash.com/photo-1581094288338-2314dddb7ecc?auto=format&fit=crop&q=80&w=800',
    images: [
      'https://images.unsplash.com/photo-1581094288338-2314dddb7ecc?auto=format&fit=crop&q=80&w=800'
    ],
    location: 'Pune, MH',
    country: 'India',
    state: 'Maharashtra',
    city: 'Pune',
    owner: 'Patil Constructions',
    phone: '+91 99887 76655',
    detailedAddress: 'Hadapsar Industrial Area, Pune 411028',
    description: 'Powerful mixer for construction projects. Self-pickup from the yard.'
  },
  {
    id: '6',
    name: 'Modern Farmhouse',
    category: 'Farmhouse',
    price: 500,
    imageUrl: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&q=80&w=800',
    images: [
      'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&q=80&w=800'
    ],
    location: 'Austin, TX',
    country: 'USA',
    state: 'Texas',
    city: 'Austin',
    owner: 'Green Valley Estates',
    phone: '+1 555-1122',
    detailedAddress: 'Hill Country Rd, Austin, TX 78736',
    description: 'Perfect for weekend getaways or parties. Spacious 4-bedroom house with a pool.'
  }
];
