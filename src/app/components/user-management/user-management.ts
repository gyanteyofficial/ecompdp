import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UserService } from '../../services/user.service';
import { ProductService } from '../../services/product.service';
import { User } from '../../models/user.model';

interface UserForm {
  name: string;
  email: string;
  password: string;
  role: User['role'];
  status: User['status'];
  sellerId: number | null;
}

@Component({
  selector: 'app-user-management',
  imports: [CommonModule, FormsModule],
  templateUrl: './user-management.html',
  styleUrl: './user-management.css'
})
export class UserManagement {
  userService = inject(UserService);
  productService = inject(ProductService);

  showModal = signal(false);
  editingUser = signal<User | null>(null);
  deleteConfirm = signal<number | null>(null);
  search = signal('');

  formData: UserForm = this.emptyForm();
  formError = signal('');

  roles: User['role'][] = ['admin', 'seller', 'customer'];
  statuses: User['status'][] = ['active', 'inactive'];

  sellers = computed(() => this.productService.getSellers());

  filteredUsers = computed(() => {
    const q = this.search().toLowerCase();
    return this.userService.users()
      .filter(u => !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q));
  });

  sellerName(sellerId?: number): string {
    if (sellerId == null) return '—';
    return this.sellers().find(s => s.id === sellerId)?.name ?? `#${sellerId}`;
  }

  emptyForm(): UserForm {
    return { name: '', email: '', password: '', role: 'customer', status: 'active', sellerId: null };
  }

  openAdd(): void {
    this.editingUser.set(null);
    this.formData = this.emptyForm();
    this.formError.set('');
    this.showModal.set(true);
  }

  openEdit(user: User): void {
    this.editingUser.set(user);
    this.formData = { name: user.name, email: user.email, password: '', role: user.role, status: user.status, sellerId: user.sellerId ?? null };
    this.formError.set('');
    this.showModal.set(true);
  }

  closeModal(): void {
    this.showModal.set(false);
  }

  saveUser(): void {
    const { name, email, password, role, status, sellerId } = this.formData;
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const editing = this.editingUser();

    if (!trimmedName || !trimmedEmail || (!editing && !password)) {
      this.formError.set('Please fill in all required fields.');
      return;
    }
    if (!emailPattern.test(trimmedEmail)) {
      this.formError.set('Please enter a valid email address.');
      return;
    }
    if ((!editing || password) && password.length < 6) {
      this.formError.set('Password must be at least 6 characters.');
      return;
    }
    if (role === 'seller' && sellerId == null) {
      this.formError.set('Please assign a storefront for this seller.');
      return;
    }

    if (this.userService.emailExists(trimmedEmail, editing?.id)) {
      this.formError.set('A user with this email already exists.');
      return;
    }

    const resolvedSellerId = role === 'seller' ? sellerId! : undefined;

    if (editing) {
      const updates: Partial<Omit<User, 'id' | 'createdAt'>> = { name: trimmedName, email: trimmedEmail, role, status, sellerId: resolvedSellerId };
      if (password) updates.password = password;
      this.userService.updateUser(editing.id, updates);
    } else {
      this.userService.addUser({ name: trimmedName, email: trimmedEmail, password, role, status, sellerId: resolvedSellerId });
    }
    this.closeModal();
  }

  confirmDelete(id: number): void {
    this.deleteConfirm.set(id);
  }

  doDelete(id: number): void {
    this.userService.deleteUser(id);
    this.deleteConfirm.set(null);
  }

  cancelDelete(): void {
    this.deleteConfirm.set(null);
  }

  roleClass(role: User['role']): string {
    if (role === 'admin') return 'badge-danger';
    if (role === 'seller') return 'badge-primary';
    return 'badge-success';
  }

  statusClass(status: User['status']): string {
    return status === 'active' ? 'badge-success' : 'badge-warning';
  }
}
