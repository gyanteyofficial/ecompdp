import { Injectable, inject, signal, computed } from '@angular/core';
import { UserService } from './user.service';
import { User } from '../models/user.model';

const STORAGE_KEY = 'shopease_auth_user_id';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private userService = inject(UserService);

  private _currentUserId = signal<number | null>(this.readStoredId());

  currentUser = computed<User | null>(() => {
    const id = this._currentUserId();
    return id == null ? null : this.userService.getById(id) ?? null;
  });

  isLoggedIn = computed(() => this.currentUser() !== null);

  private readStoredId(): number | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? Number(raw) : null;
    } catch {
      return null;
    }
  }

  private persist(id: number | null): void {
    try {
      if (id == null) {
        localStorage.removeItem(STORAGE_KEY);
      } else {
        localStorage.setItem(STORAGE_KEY, String(id));
      }
    } catch {
      // localStorage may be unavailable (e.g. private browsing); ignore.
    }
  }

  login(email: string, password: string): { success: boolean; error?: string } {
    const user = this.userService.validateCredentials(email, password);
    if (!user) {
      return { success: false, error: 'Invalid email or password.' };
    }
    if (user.status === 'inactive') {
      return { success: false, error: 'This account has been deactivated.' };
    }
    this._currentUserId.set(user.id);
    this.persist(user.id);
    return { success: true };
  }

  signup(name: string, email: string, password: string): { success: boolean; error?: string } {
    if (this.userService.emailExists(email)) {
      return { success: false, error: 'An account with this email already exists.' };
    }
    const user = this.userService.addUser({
      name, email, password, role: 'customer', status: 'active'
    });
    this._currentUserId.set(user.id);
    this.persist(user.id);
    return { success: true };
  }

  logout(): void {
    this._currentUserId.set(null);
    this.persist(null);
  }
}
