import { Component, inject, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../services/product.service';
import { CartService } from '../../services/cart.service';
import { Product } from '../../models/product.model';

@Component({
  selector: 'app-product-list',
  imports: [FormsModule],
  templateUrl: './product-list.html',
  styleUrl: './product-list.css'
})
export class ProductList {
  products = inject(ProductService);
  cart = inject(CartService);

  search = signal('');
  selectedCategory = signal('All');
  sortBy = signal('default');
  addedIds = signal<Set<number>>(new Set());

  categories = this.products.categories;

  filtered = computed(() => {
    let list = this.products.products();
    const q = this.search().toLowerCase();
    const cat = this.selectedCategory();
    const sort = this.sortBy();

    if (q) list = list.filter(p => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q));
    if (cat !== 'All') list = list.filter(p => p.category === cat);

    if (sort === 'price-asc') list = [...list].sort((a, b) => a.price - b.price);
    else if (sort === 'price-desc') list = [...list].sort((a, b) => b.price - a.price);
    else if (sort === 'rating') list = [...list].sort((a, b) => b.rating - a.rating);

    return list;
  });

  addToCart(product: Product): void {
    this.cart.addToCart(product, 1);
    const ids = new Set(this.addedIds());
    ids.add(product.id);
    this.addedIds.set(ids);
    setTimeout(() => {
      const updated = new Set(this.addedIds());
      updated.delete(product.id);
      this.addedIds.set(updated);
    }, 1500);
  }

  stars(rating: number): string[] {
    return Array.from({ length: 5 }, (_, i) =>
      i < Math.floor(rating) ? 'full' : i < rating ? 'half' : 'empty'
    );
  }

  onSearch(value: string): void { this.search.set(value); }
  onCategory(cat: string): void { this.selectedCategory.set(cat); }
  onSort(value: string): void { this.sortBy.set(value); }
}
