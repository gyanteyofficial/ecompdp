import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CartService } from '../../services/cart.service';

@Component({
  selector: 'app-cart',
  imports: [RouterLink],
  templateUrl: './cart.html',
  styleUrl: './cart.css'
})
export class Cart {
  cart = inject(CartService);
  router = inject(Router);

  updateQty(productId: number, value: string): void {
    const qty = parseInt(value, 10);
    if (!isNaN(qty)) this.cart.updateQuantity(productId, qty);
  }

  remove(productId: number): void {
    this.cart.removeFromCart(productId);
  }

  checkout(): void {
    this.router.navigate(['/checkout']);
  }
}
