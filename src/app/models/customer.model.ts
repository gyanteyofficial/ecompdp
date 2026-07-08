import { Address } from './address.model';

export interface Customer extends Address {
  id: number;
  name: string;
  email: string;
  phone: string;
  createdAt: Date;
}
