import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CustomerService } from '../../services/customer.service';
import { Customer } from '../../models/customer.model';

interface CustomerForm {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  country: string;
}

@Component({
  selector: 'app-customer-management',
  imports: [CommonModule, FormsModule],
  templateUrl: './customer-management.html',
  styleUrl: './customer-management.css'
})
export class CustomerManagement {
  customerService = inject(CustomerService);

  showModal = signal(false);
  editingCustomer = signal<Customer | null>(null);
  deleteConfirm = signal<number | null>(null);
  search = signal('');

  formData: CustomerForm = this.emptyForm();
  formError = signal('');

  filteredCustomers = computed(() => {
    const q = this.search().toLowerCase();
    return this.customerService.customers()
      .filter(c => !q || c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q) || c.city.toLowerCase().includes(q));
  });

  emptyForm(): CustomerForm {
    return { name: '', email: '', phone: '', address: '', city: '', state: '', zip: '', country: '' };
  }

  openAdd(): void {
    this.editingCustomer.set(null);
    this.formData = this.emptyForm();
    this.formError.set('');
    this.showModal.set(true);
  }

  openEdit(customer: Customer): void {
    this.editingCustomer.set(customer);
    this.formData = {
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
      address: customer.address,
      city: customer.city,
      state: customer.state,
      zip: customer.zip,
      country: customer.country
    };
    this.formError.set('');
    this.showModal.set(true);
  }

  closeModal(): void {
    this.showModal.set(false);
  }

  saveCustomer(): void {
    const { name, email, phone, address, city, state, zip, country } = this.formData;
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!trimmedName || !trimmedEmail || !phone.trim() || !address.trim() || !city.trim()) {
      this.formError.set('Please fill in all required fields.');
      return;
    }
    if (!emailPattern.test(trimmedEmail)) {
      this.formError.set('Please enter a valid email address.');
      return;
    }

    const editing = this.editingCustomer();
    if (this.customerService.emailExists(trimmedEmail, editing?.id)) {
      this.formError.set('A customer with this email already exists.');
      return;
    }

    const payload = {
      name: trimmedName, email: trimmedEmail, phone: phone.trim(),
      address: address.trim(), city: city.trim(), state: state.trim(),
      zip: zip.trim(), country: country.trim()
    };

    if (editing) {
      this.customerService.updateCustomer(editing.id, payload);
    } else {
      this.customerService.addCustomer(payload);
    }
    this.closeModal();
  }

  confirmDelete(id: number): void {
    this.deleteConfirm.set(id);
  }

  doDelete(id: number): void {
    this.customerService.deleteCustomer(id);
    this.deleteConfirm.set(null);
  }

  cancelDelete(): void {
    this.deleteConfirm.set(null);
  }
}
