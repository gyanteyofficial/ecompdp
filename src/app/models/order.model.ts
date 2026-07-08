import { CartItem } from './cart.model';
import { Address } from './address.model';

export interface ShippingInfo extends Address {
  fullName: string;
  email: string;
  phone: string;
}

export type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered';

export interface Order {
  id: string;
  items: CartItem[];
  shipping: ShippingInfo;
  subtotal: number;
  tax: number;
  total: number;
  createdAt: Date;
  status: OrderStatus;
}
