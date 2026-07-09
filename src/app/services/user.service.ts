import { Injectable, signal } from '@angular/core';
import { User } from '../models/user.model';

const SAMPLE_USERS: User[] = [
  { id: 1, name: 'Avery Chen', email: 'avery.chen@shopease.com', password: 'password123', role: 'admin', status: 'active', createdAt: new Date('2025-01-12') },
  { id: 2, name: 'TechZone Store', email: 'contact@techzone.com', password: 'password123', role: 'seller', status: 'active', createdAt: new Date('2025-02-03'), sellerId: 1 },
  { id: 3, name: 'StyleHub Store', email: 'hello@stylehub.com', password: 'password123', role: 'seller', status: 'active', createdAt: new Date('2025-02-18'), sellerId: 2 },
  { id: 4, name: 'Jordan Lee', email: 'jordan.lee@example.com', password: 'password123', role: 'customer', status: 'active', createdAt: new Date('2025-03-05') },
  { id: 5, name: 'Priya Patel', email: 'priya.patel@example.com', password: 'password123', role: 'customer', status: 'inactive', createdAt: new Date('2025-04-21') },
  { id: 6, name: 'BookNest Store', email: 'hello@booknest.com', password: 'password123', role: 'seller', status: 'active', createdAt: new Date('2025-02-24'), sellerId: 3 },
  { id: 7, name: 'GreenThumb Store', email: 'contact@greenthumb.com', password: 'password123', role: 'seller', status: 'active', createdAt: new Date('2025-03-01'), sellerId: 4 },
  { id: 8, name: 'FitLife Store', email: 'hello@fitlife.com', password: 'password123', role: 'seller', status: 'active', createdAt: new Date('2025-03-08'), sellerId: 5 },
];

@Injectable({ providedIn: 'root' })
export class UserService {
  private _users = signal<User[]>(SAMPLE_USERS);

  users = this._users.asReadonly();

  getById(id: number): User | undefined {
    return this._users().find(u => u.id === id);
  }

  emailExists(email: string, excludeId?: number): boolean {
    const normalized = email.trim().toLowerCase();
    return this._users().some(u => u.email.toLowerCase() === normalized && u.id !== excludeId);
  }

  addUser(user: Omit<User, 'id' | 'createdAt'>): User {
    const newId = Math.max(0, ...this._users().map(u => u.id)) + 1;
    const created: User = { ...user, id: newId, createdAt: new Date() };
    this._users.update(list => [...list, created]);
    return created;
  }

  validateCredentials(email: string, password: string): User | undefined {
    const normalized = email.trim().toLowerCase();
    return this._users().find(u => u.email.toLowerCase() === normalized && u.password === password);
  }

  updateUser(id: number, updates: Partial<Omit<User, 'id' | 'createdAt'>>): void {
    this._users.update(list =>
      list.map(u => u.id === id ? { ...u, ...updates } : u)
    );
  }

  deleteUser(id: number): void {
    this._users.update(list => list.filter(u => u.id !== id));
  }
}
