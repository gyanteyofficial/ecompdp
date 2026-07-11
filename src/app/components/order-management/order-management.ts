import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OrderService } from '../../services/order.service';
import { ProductService } from '../../services/product.service';
import { AuthService } from '../../services/auth.service';
import { Order, OrderStatus } from '../../models/order.model';
import { Address, emptyAddress } from '../../models/address.model';
import { CartItem } from '../../models/cart.model';
import { AddressForm } from '../address-form/address-form';

interface OrderLineDraft {
  productId: number | null;
  quantity: number;
}

interface OrderForm {
  fullName: string;
  email: string;
  phone: string;
  address: Address;
  status: OrderStatus;
  lines: OrderLineDraft[];
}

@Component({
  selector: 'app-order-management',
  imports: [CommonModule, FormsModule, AddressForm],
  templateUrl: './order-management.html',
  styleUrl: './order-management.css'
})
export class OrderManagement implements OnInit {
  orderService = inject(OrderService);
  productService = inject(ProductService);
  auth = inject(AuthService);

  /** True when the logged-in user is an admin — they see and manage all orders. */
  isAdmin = computed(() => this.auth.currentUser()?.role === 'admin');

  statuses: OrderStatus[] = ['pending', 'processing', 'shipped', 'delivered'];
  products = this.productService.products;

  search = signal('');
  statusFilter = signal<OrderStatus | 'All'>('All');

  showModal = signal(false);
  editingOrder = signal<Order | null>(null);
  viewingOrder = signal<Order | null>(null);
  deleteConfirm = signal<string | null>(null);

  formData: OrderForm = this.emptyForm();
  formError = signal('');
  submitted = false;

  ngOnInit(): void {
    this.orderService.ensureSeeded(this.productService.products());
  }

  /** Source list — admins see everything, customers see only their own orders. */
  private sourceOrders = computed(() => {
    const user = this.auth.currentUser();
    if (!user) return [];
    if (user.role === 'admin') return this.orderService.orders();
    return this.orderService.getMyOrders(user.id);
  });

  filteredOrders = computed(() => {
    const q = this.search().toLowerCase();
    const status = this.statusFilter();
    return this.sourceOrders().filter(o => {
      const matchesStatus = status === 'All' || o.status === status;
      const matchesQuery = !q ||
        o.id.toLowerCase().includes(q) ||
        o.shipping.fullName.toLowerCase().includes(q) ||
        o.shipping.email.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  });

  emptyForm(): OrderForm {
    return {
      fullName: '', email: '', phone: '',
      address: emptyAddress(),
      status: 'pending',
      lines: [{ productId: null, quantity: 1 }]
    };
  }

  openAdd(): void {
    this.editingOrder.set(null);
    this.formData = this.emptyForm();
    this.formError.set('');
    this.submitted = false;
    this.showModal.set(true);
  }

  openEdit(order: Order): void {
    this.editingOrder.set(order);
    this.formData = {
      fullName: order.shipping.fullName,
      email: order.shipping.email,
      phone: order.shipping.phone,
      address: {
        address: order.shipping.address,
        city: order.shipping.city,
        state: order.shipping.state,
        zip: order.shipping.zip,
        country: order.shipping.country
      },
      status: order.status,
      lines: order.items.map(i => ({ productId: i.product.id, quantity: i.quantity }))
    };
    this.formError.set('');
    this.submitted = false;
    this.showModal.set(true);
  }

  closeModal(): void {
    this.showModal.set(false);
  }

  viewOrder(order: Order): void {
    this.viewingOrder.set(order);
  }

  closeView(): void {
    this.viewingOrder.set(null);
  }

  addLine(): void {
    this.formData.lines = [...this.formData.lines, { productId: null, quantity: 1 }];
  }

  removeLine(index: number): void {
    if (this.formData.lines.length <= 1) return;
    this.formData.lines = this.formData.lines.filter((_, i) => i !== index);
  }

  linePreviewTotal(line: OrderLineDraft): number {
    const product = line.productId != null ? this.productService.getById(line.productId) : undefined;
    return product ? product.price * (line.quantity || 0) : 0;
  }

  formSubtotalPreview(): number {
    return this.formData.lines.reduce((sum, line) => sum + this.linePreviewTotal(line), 0);
  }

  saveOrder(): void {
    this.submitted = true;
    const { fullName, email, phone, address, status, lines } = this.formData;
    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!trimmedName || !trimmedEmail || !phone.trim()) {
      this.formError.set('Please fill in customer name, email, and phone.');
      return;
    }
    if (!emailPattern.test(trimmedEmail)) {
      this.formError.set('Please enter a valid email address.');
      return;
    }
    if (!address.address.trim() || !address.city.trim()) {
      this.formError.set('Please complete the shipping address.');
      return;
    }

    const validLines = lines.filter(l => l.productId != null && l.quantity > 0);
    if (validLines.length === 0) {
      this.formError.set('Add at least one product with a quantity greater than zero.');
      return;
    }

    const items: CartItem[] = validLines.map(l => ({
      product: this.productService.getById(l.productId!)!,
      quantity: l.quantity
    }));

    const shipping = { fullName: trimmedName, email: trimmedEmail, phone: phone.trim(), ...address };

    const editing = this.editingOrder();
    if (editing) {
      this.orderService.updateOrder(editing.id, { items, shipping, status });
    } else {
      this.orderService.addOrder(items, shipping, status);
    }
    this.closeModal();
  }

  confirmDelete(id: string): void {
    this.deleteConfirm.set(id);
  }

  doDelete(id: string): void {
    this.orderService.deleteOrder(id);
    this.deleteConfirm.set(null);
  }

  cancelDelete(): void {
    this.deleteConfirm.set(null);
  }

  statusClass(status: OrderStatus): string {
    switch (status) {
      case 'pending': return 'badge-warning';
      case 'processing': return 'badge-primary';
      case 'shipped': return 'badge-primary';
      case 'delivered': return 'badge-success';
    }
  }
}
