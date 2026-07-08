import { Injectable, signal } from '@angular/core';
import { Customer } from '../models/customer.model';

const SAMPLE_CUSTOMERS: Customer[] = [
  {
    id: 1, name: 'Jordan Lee', email: 'jordan.lee@example.com', phone: '555-0101',
    address: '221 Maple St', city: 'Austin', state: 'TX', zip: '78701', country: 'USA',
    createdAt: new Date('2025-03-05')
  },
  {
    id: 2, name: 'Priya Patel', email: 'priya.patel@example.com', phone: '555-0142',
    address: '88 Birchwood Ave', city: 'Seattle', state: 'WA', zip: '98101', country: 'USA',
    createdAt: new Date('2025-04-21')
  },
  {
    id: 3, name: 'Marcus Webb', email: 'marcus.webb@example.com', phone: '555-0198',
    address: '14 Riverside Dr', city: 'Denver', state: 'CO', zip: '80202', country: 'USA',
    createdAt: new Date('2025-05-09')
  },
];

@Injectable({ providedIn: 'root' })
export class CustomerService {
  private _customers = signal<Customer[]>(SAMPLE_CUSTOMERS);

  customers = this._customers.asReadonly();

  getById(id: number): Customer | undefined {
    return this._customers().find(c => c.id === id);
  }

  emailExists(email: string, excludeId?: number): boolean {
    const normalized = email.trim().toLowerCase();
    return this._customers().some(c => c.email.toLowerCase() === normalized && c.id !== excludeId);
  }

  addCustomer(customer: Omit<Customer, 'id' | 'createdAt'>): void {
    const newId = Math.max(0, ...this._customers().map(c => c.id)) + 1;
    this._customers.update(list => [...list, { ...customer, id: newId, createdAt: new Date() }]);
  }

  updateCustomer(id: number, updates: Partial<Omit<Customer, 'id' | 'createdAt'>>): void {
    this._customers.update(list =>
      list.map(c => c.id === id ? { ...c, ...updates } : c)
    );
  }

  deleteCustomer(id: number): void {
    this._customers.update(list => list.filter(c => c.id !== id));
  }
}
