import { Injectable, signal, computed } from '@angular/core';
import { Product } from '../models/product.model';

const SAMPLE_PRODUCTS: Product[] = [
  {
    id: 1, name: 'Wireless Noise-Cancelling Headphones', price: 149.99,
    description: 'Premium over-ear headphones with active noise cancellation, 30h battery, and crystal-clear sound.',
    image: 'https://picsum.photos/seed/headphones/400/300',
    category: 'Electronics', stock: 24, sellerId: 1, sellerName: 'TechZone',
    rating: 4.5, reviews: 128
  },
  {
    id: 2, name: 'Smart Watch Pro', price: 299.99,
    description: 'Feature-packed smartwatch with health tracking, GPS, AMOLED display, and 5-day battery life.',
    image: 'https://picsum.photos/seed/smartwatch/400/300',
    category: 'Electronics', stock: 15, sellerId: 1, sellerName: 'TechZone',
    rating: 4.7, reviews: 85
  },
  {
    id: 3, name: 'Mechanical Keyboard RGB', price: 89.99,
    description: 'Tactile mechanical switches, per-key RGB lighting, compact TKL layout. Perfect for gaming & typing.',
    image: 'https://picsum.photos/seed/keyboard/400/300',
    category: 'Electronics', stock: 40, sellerId: 1, sellerName: 'TechZone',
    rating: 4.3, reviews: 210
  },
  {
    id: 4, name: 'Men\'s Classic Oxford Shirt', price: 59.99,
    description: '100% premium cotton oxford shirt, relaxed fit. Available in multiple colors. Machine washable.',
    image: 'https://picsum.photos/seed/shirt/400/300',
    category: 'Clothing', stock: 60, sellerId: 2, sellerName: 'StyleHub',
    rating: 4.2, reviews: 67
  },
  {
    id: 5, name: 'Women\'s Running Sneakers', price: 99.99,
    description: 'Lightweight mesh upper, responsive cushioning, ideal for daily runs and casual wear.',
    image: 'https://picsum.photos/seed/sneakers/400/300',
    category: 'Clothing', stock: 35, sellerId: 2, sellerName: 'StyleHub',
    rating: 4.6, reviews: 153
  },
  {
    id: 6, name: 'Leather Tote Bag', price: 79.99,
    description: 'Genuine leather tote with laptop compartment, interior pockets, and magnetic closure.',
    image: 'https://picsum.photos/seed/totebag/400/300',
    category: 'Clothing', stock: 18, sellerId: 2, sellerName: 'StyleHub',
    rating: 4.4, reviews: 42
  },
  {
    id: 7, name: 'The Art of Clean Code', price: 34.99,
    description: 'A comprehensive guide to writing maintainable, readable, and elegant software. Bestseller.',
    image: 'https://picsum.photos/seed/book1/400/300',
    category: 'Books', stock: 100, sellerId: 3, sellerName: 'BookNest',
    rating: 4.8, reviews: 312
  },
  {
    id: 8, name: 'Atomic Habits', price: 18.99,
    description: 'An easy and proven way to build good habits and break bad ones. #1 New York Times Bestseller.',
    image: 'https://picsum.photos/seed/atomichabits/400/300',
    category: 'Books', stock: 75, sellerId: 3, sellerName: 'BookNest',
    rating: 4.9, reviews: 521
  },
  {
    id: 9, name: 'Succulent Plant Set (3 Pack)', price: 24.99,
    description: 'Curated set of 3 low-maintenance succulents in ceramic pots. Perfect for home or office.',
    image: 'https://picsum.photos/seed/plants/400/300',
    category: 'Home & Garden', stock: 45, sellerId: 4, sellerName: 'GreenThumb',
    rating: 4.3, reviews: 89
  },
  {
    id: 10, name: 'Ceramic Pour-Over Coffee Set', price: 49.99,
    description: 'Handcrafted ceramic dripper with matching mug and wooden stand. Elevate your coffee ritual.',
    image: 'https://picsum.photos/seed/coffee/400/300',
    category: 'Home & Garden', stock: 30, sellerId: 4, sellerName: 'GreenThumb',
    rating: 4.6, reviews: 74
  },
  {
    id: 11, name: 'Yoga Mat Premium', price: 44.99,
    description: 'Non-slip, eco-friendly cork surface, 6mm thick for joint support. Comes with carry strap.',
    image: 'https://picsum.photos/seed/yogamat/400/300',
    category: 'Sports', stock: 55, sellerId: 5, sellerName: 'FitLife',
    rating: 4.5, reviews: 138
  },
  {
    id: 12, name: 'Adjustable Dumbbell Set', price: 249.99,
    description: 'Space-saving adjustable dumbbells from 5–52.5 lbs. Replaces 15 sets of weights.',
    image: 'https://picsum.photos/seed/dumbbells/400/300',
    category: 'Sports', stock: 10, sellerId: 5, sellerName: 'FitLife',
    rating: 4.7, reviews: 193
  }
];

@Injectable({ providedIn: 'root' })
export class ProductService {
  private _products = signal<Product[]>(SAMPLE_PRODUCTS);

  products = this._products.asReadonly();

  categories = computed(() => {
    const cats = new Set(this._products().map(p => p.category));
    return ['All', ...Array.from(cats).sort()];
  });

  getById(id: number): Product | undefined {
    return this._products().find(p => p.id === id);
  }

  addProduct(product: Omit<Product, 'id'>): void {
    const newId = Math.max(0, ...this._products().map(p => p.id)) + 1;
    this._products.update(list => [...list, { ...product, id: newId }]);
  }

  updateProduct(id: number, updates: Partial<Product>): void {
    this._products.update(list =>
      list.map(p => p.id === id ? { ...p, ...updates } : p)
    );
  }

  deleteProduct(id: number): void {
    this._products.update(list => list.filter(p => p.id !== id));
  }

  decrementStock(id: number, qty: number): void {
    this._products.update(list =>
      list.map(p => p.id === id ? { ...p, stock: Math.max(0, p.stock - qty) } : p)
    );
  }

  getSellerProducts(sellerId: number): Product[] {
    return this._products().filter(p => p.sellerId === sellerId);
  }

  /** Distinct seller id/name pairs derived from current product listings, for admin filters/pickers. */
  getSellers(): { id: number; name: string }[] {
    const map = new Map<number, string>();
    for (const p of this._products()) {
      if (!map.has(p.sellerId)) map.set(p.sellerId, p.sellerName);
    }
    return Array.from(map, ([id, name]) => ({ id, name })).sort((a, b) => a.name.localeCompare(b.name));
  }
}
