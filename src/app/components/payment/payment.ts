import { Component, inject, signal, OnInit } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { CartService } from '../../services/cart.service';
import { OrderService } from '../../services/order.service';
import { ProductService } from '../../services/product.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-payment',
  imports: [ReactiveFormsModule],
  templateUrl: './payment.html',
  styleUrl: './payment.css'
})
export class Payment implements OnInit {
  cart = inject(CartService);
  order = inject(OrderService);
  products = inject(ProductService);
  auth = inject(AuthService);
  router = inject(Router);
  fb = inject(FormBuilder);

  processing = signal(false);
  submitted = false;
  selectedMethod = signal<'card' | 'paypal' | 'apple'>('card');

  ngOnInit(): void {
    if (this.cart.items().length === 0 || !this.order.pendingShipping()) {
      this.router.navigate(['/cart']);
    }
  }

  form = this.fb.group({
    cardName: ['', Validators.required],
    cardNumber: ['', [Validators.required, Validators.pattern(/^\d{4}\s?\d{4}\s?\d{4}\s?\d{4}$/)]],
    expiry: ['', [Validators.required, Validators.pattern(/^(0[1-9]|1[0-2])\/\d{2}$/)]],
    cvv: ['', [Validators.required, Validators.pattern(/^\d{3,4}$/)]],
  });

  isInvalid(field: string): boolean {
    const c = this.form.get(field);
    return !!(c && c.invalid && (c.dirty || c.touched || this.submitted));
  }

  formatCard(e: Event): void {
    const input = e.target as HTMLInputElement;
    let v = input.value.replace(/\D/g, '').slice(0, 16);
    v = v.replace(/(.{4})/g, '$1 ').trim();
    input.value = v;
    this.form.get('cardNumber')?.setValue(v, { emitEvent: false });
  }

  formatExpiry(e: Event): void {
    const input = e.target as HTMLInputElement;
    let v = input.value.replace(/\D/g, '').slice(0, 4);
    if (v.length >= 3) v = v.slice(0, 2) + '/' + v.slice(2);
    input.value = v;
    this.form.get('expiry')?.setValue(v, { emitEvent: false });
  }

  onSubmit(): void {
    this.submitted = true;
    if (this.selectedMethod() === 'card' && this.form.invalid) return;

    this.processing.set(true);
    const items = this.cart.items();
    const subtotal = this.cart.subtotal();
    const tax = this.cart.tax();

    setTimeout(() => {
      const placed = this.order.placeOrder(items, subtotal, tax, this.auth.currentUser()?.id);
      this.processing.set(false);
      if (!placed) {
        this.router.navigate(['/cart']);
        return;
      }
      // Decrement stock
      items.forEach(item => this.products.decrementStock(item.product.id, item.quantity));
      this.cart.clear();
      this.router.navigate(['/order-success']);
    }, 2000);
  }
}
