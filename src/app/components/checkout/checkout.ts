import { Component, inject, OnInit } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { CartService } from '../../services/cart.service';
import { OrderService } from '../../services/order.service';
import { AddressForm } from '../address-form/address-form';
import { emptyAddress } from '../../models/address.model';

@Component({
  selector: 'app-checkout',
  imports: [ReactiveFormsModule, AddressForm],
  templateUrl: './checkout.html',
  styleUrl: './checkout.css'
})
export class Checkout implements OnInit {
  cart = inject(CartService);
  order = inject(OrderService);
  router = inject(Router);
  fb = inject(FormBuilder);

  readonly zipPattern = /^\d{5}(-\d{4})?$/;

  ngOnInit(): void {
    if (this.cart.items().length === 0) {
      this.router.navigate(['/cart']);
    }
  }

  form = this.fb.group({
    fullName: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required, Validators.pattern(/^[\d\s\-\+\(\)]{7,15}$/)]],
    address: [emptyAddress(), Validators.required],
  });

  submitted = false;

  isInvalid(field: string): boolean {
    const c = this.form.get(field);
    return !!(c && c.invalid && (c.dirty || c.touched || this.submitted));
  }

  onSubmit(): void {
    this.submitted = true;
    if (this.form.invalid) return;
    const { fullName, email, phone, address } = this.form.getRawValue();
    this.order.setShipping({ fullName, email, phone, ...address });
    this.router.navigate(['/payment']);
  }
}
