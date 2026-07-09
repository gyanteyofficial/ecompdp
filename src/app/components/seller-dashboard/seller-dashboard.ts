import { Component, inject, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProductService } from '../../services/product.service';
import { OrderService } from '../../services/order.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-seller-dashboard',
  imports: [RouterLink],
  templateUrl: './seller-dashboard.html',
  styleUrl: './seller-dashboard.css'
})
export class SellerDashboard {
  productService = inject(ProductService);
  orderService = inject(OrderService);
  private auth = inject(AuthService);

  /** Admins see an aggregate across every seller; a seller only sees their own storefront id. */
  isAdmin = computed(() => this.auth.currentUser()?.role === 'admin');
  sellerId = computed(() => this.auth.currentUser()?.sellerId ?? null);
  storeName = computed(() =>
    this.isAdmin() ? 'All Stores' : (this.productService.getSellers().find(s => s.id === this.sellerId())?.name ?? 'your store')
  );

  myProducts = computed(() =>
    this.isAdmin() ? this.productService.products() : this.productService.getSellerProducts(this.sellerId() ?? -1)
  );

  totalRevenue = computed(() =>
    this.orderService.orders().reduce((sum, order) => {
      const mine = this.isAdmin() ? order.items : order.items.filter(i => i.product.sellerId === this.sellerId());
      return sum + mine.reduce((s, i) => s + i.product.price * i.quantity, 0);
    }, 0)
  );

  totalOrders = computed(() =>
    this.orderService.orders().filter(o =>
      this.isAdmin() || o.items.some(i => i.product.sellerId === this.sellerId())
    ).length
  );

  lowStockProducts = computed(() =>
    this.myProducts().filter(p => p.stock < 10)
  );

  recentOrders = computed(() =>
    this.orderService.orders()
      .filter(o => this.isAdmin() || o.items.some(i => i.product.sellerId === this.sellerId()))
      .slice(0, 5)
  );

  totalStockValue = computed(() =>
    this.myProducts().reduce((sum, p) => sum + p.price * p.stock, 0)
  );

  avgRating = computed(() => {
    const list = this.myProducts();
    if (list.length === 0) return 0;
    return list.reduce((s, p) => s + p.rating, 0) / list.length;
  });

  totalReviews = computed(() =>
    this.myProducts().reduce((s, p) => s + p.reviews, 0)
  );

  categoryCount = computed(() =>
    new Set(this.myProducts().map(p => p.category)).size
  );
}
