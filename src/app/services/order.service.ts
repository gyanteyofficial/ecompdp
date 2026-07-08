import { Injectable, signal } from '@angular/core';
import { Order, ShippingInfo } from '../models/order.model';
import { CartItem } from '../models/cart.model';

@Injectable({ providedIn: 'root' })
export class OrderService {
  private _pendingShipping = signal<ShippingInfo | null>(null);
  private _orders = signal<Order[]>([]);

  pendingShipping = this._pendingShipping.asReadonly();
  orders = this._orders.asReadonly();

  setShipping(info: ShippingInfo): void {
    this._pendingShipping.set(info);
  }

  placeOrder(items: CartItem[], subtotal: number, tax: number): Order | null {
    const shipping = this._pendingShipping();
    if (!shipping || items.length === 0) {
      return null;
    }
    const order: Order = {
      id: 'ORD-' + Date.now().toString(36).toUpperCase(),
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

  getLatestOrder(): Order | null {
    const list = this._orders();
    return list.length ? list[0] : null;
  }
}
