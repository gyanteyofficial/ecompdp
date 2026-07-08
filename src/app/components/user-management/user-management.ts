import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UserService } from '../../services/user.service';
import { User } from '../../models/user.model';

interface UserForm {
  name: string;
  email: string;
  role: User['role'];
  status: User['status'];
}

@Component({
  selector: 'app-user-management',
  imports: [CommonModule, FormsModule],
  templateUrl: './user-management.html',
  styleUrl: './user-management.css'
})
export class UserManagement {
  userService = inject(UserService);

  showModal = signal(false);
  editingUser = signal<User | null>(null);
  deleteConfirm = signal<number | null>(null);
  search = signal('');

  formData: UserForm = this.emptyForm();
  formError = signal('');

  roles: User['role'][] = ['admin', 'seller', 'customer'];
  statuses: User['status'][] = ['active', 'inactive'];

  filteredUsers = computed(() => {
    const q = this.search().toLowerCase();
    return this.userService.users()
      .filter(u => !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q));
  });

  emptyForm(): UserForm {
    return { name: '', email: '', role: 'customer', status: 'active' };
  }

  openAdd(): void {
    this.editingUser.set(null);
    this.formData = this.emptyForm();
    this.formError.set('');
    this.showModal.set(true);
  }

  openEdit(user: User): void {
    this.editingUser.set(user);
    this.formData = { name: user.name, email: user.email, role: user.role, status: user.status };
    this.formError.set('');
    this.showModal.set(true);
  }

  closeModal(): void {
    this.showModal.set(false);
  }

  saveUser(): void {
    const { name, email, role, status } = this.formData;
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!trimmedName || !trimmedEmail) {
      this.formError.set('Please fill in all required fields.');
      return;
    }
    if (!emailPattern.test(trimmedEmail)) {
      this.formError.set('Please enter a valid email address.');
      return;
    }

    const editing = this.editingUser();
    if (this.userService.emailExists(trimmedEmail, editing?.id)) {
      this.formError.set('A user with this email already exists.');
      return;
    }

    if (editing) {
      this.userService.updateUser(editing.id, { name: trimmedName, email: trimmedEmail, role, status });
    } else {
      this.userService.addUser({ name: trimmedName, email: trimmedEmail, role, status });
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
