import { CartItem } from './cart.model';

export interface ShippingInfo {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  country: string;
}

export interface Order {
  id: string;
  items: CartItem[];
  shipping: ShippingInfo;
  subtotal: number;
  tax: number;
  total: number;
  createdAt: Date;
  status: 'pending' | 'processing' | 'shipped' | 'delivered';
}
