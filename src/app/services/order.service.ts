import { Injectable, signal } from '@angular/core';
import { Order, OrderStatus, ShippingInfo } from '../models/order.model';
import { CartItem } from '../models/cart.model';
import { Product } from '../models/product.model';

function makeShipping(overrides: Partial<ShippingInfo>): ShippingInfo {
  return {
    fullName: '', email: '', phone: '',
    address: '', city: '', state: '', zip: '', country: 'United States',
    ...overrides
  };
}

function sampleItem(product: Product, quantity: number): CartItem {
  return { product, quantity };
}

const TAX_RATE = 0.08;

function makeSampleOrders(products: Product[]): Order[] {
  const byId = (id: number) => products.find(p => p.id === id)!;
  const orders: { id: string; items: CartItem[]; shipping: ShippingInfo; status: OrderStatus; createdAt: Date }[] = [
    {
      id: 'ORD-SAMPLE1',
      items: [sampleItem(byId(1), 1), sampleItem(byId(3), 1)],
      shipping: makeShipping({
        fullName: 'Jordan Lee', email: 'jordan.lee@example.com', phone: '555-0101',
        address: '221 Maple St', city: 'Austin', state: 'TX', zip: '78701', country: 'United States'
      }),
      status: 'delivered',
      createdAt: new Date('2025-03-10')
    },
    {
      id: 'ORD-SAMPLE2',
      items: [sampleItem(byId(5), 2)],
      shipping: makeShipping({
        fullName: 'Priya Patel', email: 'priya.patel@example.com', phone: '555-0142',
        address: '88 Birchwood Ave', city: 'Seattle', state: 'WA', zip: '98101', country: 'United States'
      }),
      status: 'shipped',
      createdAt: new Date('2025-04-25')
    },
    {
      id: 'ORD-SAMPLE3',
      items: [sampleItem(byId(8), 1), sampleItem(byId(9), 1), sampleItem(byId(11), 1)],
      shipping: makeShipping({
        fullName: 'Marcus Webb', email: 'marcus.webb@example.com', phone: '555-0198',
        address: '14 Riverside Dr', city: 'Denver', state: 'CO', zip: '80202', country: 'United States'
      }),
      status: 'pending',
      createdAt: new Date('2025-05-12')
    }
  ];

  return orders.map(o => {
    const subtotal = o.items.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
    const tax = +(subtotal * TAX_RATE).toFixed(2);
    return {
      id: o.id, items: o.items, shipping: o.shipping,
      subtotal: +subtotal.toFixed(2), tax, total: +(subtotal + tax).toFixed(2),
      createdAt: o.createdAt, status: o.status
    };
  });
}

@Injectable({ providedIn: 'root' })
export class OrderService {
  private _pendingShipping = signal<ShippingInfo | null>(null);
  private _orders = signal<Order[]>([]);
  private seeded = false;

  pendingShipping = this._pendingShipping.asReadonly();
  orders = this._orders.asReadonly();

  /**
   * Lazily seeds sample orders the first time the Order Management page opens,
   * but ONLY when the order list is still empty (i.e. no real orders have been
   * placed yet). This prevents overwriting orders created via checkout/payment.
   */
  ensureSeeded(products: Product[]): void {
    if (this.seeded || products.length === 0) return;
    this.seeded = true;
    // Never overwrite real orders that arrived via placeOrder().
    if (this._orders().length > 0) return;
    const samples = makeSampleOrders(products.filter(p => [1, 3, 5, 8, 9, 11].includes(p.id)));
    if (samples.length > 0) {
      this._orders.set(samples);
    }
  }

  setShipping(info: ShippingInfo): void {
    this._pendingShipping.set(info);
  }

  placeOrder(items: CartItem[], subtotal: number, tax: number, userId?: number): Order | null {
    const shipping = this._pendingShipping();
    if (!shipping || items.length === 0) {
      return null;
    }
    const order: Order = {
      id: 'ORD-' + Date.now().toString(36).toUpperCase(),
      userId,
      items,
      shipping,
      subtotal,
      tax,
      total: subtotal + tax,
      createdAt: new Date(),
      status: 'processing'
    };
    this._orders.update(list => [order, ...list]);
    this._pendingShipping.set(null);
    return order;
  }

  /** Returns only the orders belonging to a specific user (for customer view). */
  getMyOrders(userId: number): Order[] {
    return this._orders().filter(o => o.userId === userId);
  }

  getLatestOrder(): Order | null {
    const list = this._orders();
    return list.length ? list[0] : null;
  }

  getById(id: string): Order | undefined {
    return this._orders().find(o => o.id === id);
  }

  addOrder(items: CartItem[], shipping: ShippingInfo, status: OrderStatus = 'pending'): Order {
    const subtotal = +items.reduce((sum, i) => sum + i.product.price * i.quantity, 0).toFixed(2);
    const tax = +(subtotal * TAX_RATE).toFixed(2);
    const order: Order = {
      id: 'ORD-' + Date.now().toString(36).toUpperCase(),
      items, shipping, subtotal, tax, total: +(subtotal + tax).toFixed(2),
      createdAt: new Date(), status
    };
    this._orders.update(list => [order, ...list]);
    return order;
  }

  updateOrder(id: string, updates: { items?: CartItem[]; shipping?: ShippingInfo; status?: OrderStatus }): void {
    this._orders.update(list => list.map(o => {
      if (o.id !== id) return o;
      const items = updates.items ?? o.items;
      const subtotal = +items.reduce((sum, i) => sum + i.product.price * i.quantity, 0).toFixed(2);
      const tax = +(subtotal * TAX_RATE).toFixed(2);
      return {
        ...o,
        items,
        shipping: updates.shipping ?? o.shipping,
        status: updates.status ?? o.status,
        subtotal, tax, total: +(subtotal + tax).toFixed(2)
      };
    }));
  }

  updateStatus(id: string, status: OrderStatus): void {
    this._orders.update(list => list.map(o => o.id === id ? { ...o, status } : o));
  }

  deleteOrder(id: string): void {
    this._orders.update(list => list.filter(o => o.id !== id));
  }
}
