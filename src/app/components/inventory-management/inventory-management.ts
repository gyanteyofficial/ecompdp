import { Component, inject, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ProductService } from '../../services/product.service';
import { Product } from '../../models/product.model';

interface ProductForm {
  name: string;
  description: string;
  price: number | null;
  category: string;
  stock: number | null;
  image: string;
}

@Component({
  selector: 'app-inventory-management',
  imports: [FormsModule, RouterLink],
  templateUrl: './inventory-management.html',
  styleUrl: './inventory-management.css'
})
export class InventoryManagement {
  productService = inject(ProductService);

  readonly sellerId = 1;
  readonly sellerName = 'TechZone';

  showModal = signal(false);
  editingProduct = signal<Product | null>(null);
  deleteConfirm = signal<number | null>(null);
  search = signal('');

  formData: ProductForm = this.emptyForm();
  formError = signal('');

  categories = ['Electronics', 'Clothing', 'Books', 'Home & Garden', 'Sports', 'Other'];

  myProducts = computed(() => {
    const q = this.search().toLowerCase();
    return this.productService.getSellerProducts(this.sellerId)
      .filter(p => !q || p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q));
  });

  emptyForm(): ProductForm {
    return { name: '', description: '', price: null, category: 'Electronics', stock: null, image: '' };
  }

  openAdd(): void {
    this.editingProduct.set(null);
    this.formData = this.emptyForm();
    this.formError.set('');
    this.showModal.set(true);
  }

  openEdit(product: Product): void {
    this.editingProduct.set(product);
    this.formData = {
      name: product.name,
      description: product.description,
      price: product.price,
      category: product.category,
      stock: product.stock,
      image: product.image
    };
    this.formError.set('');
    this.showModal.set(true);
  }

  closeModal(): void {
    this.showModal.set(false);
  }

  saveProduct(): void {
    const { name, description, price, category, stock } = this.formData;
    if (!name.trim() || !description.trim() || price == null || price <= 0 || stock == null || stock < 0) {
      this.formError.set('Please fill in all required fields with valid values.');
      return;
    }
    const image = this.formData.image.trim() ||
      `https://picsum.photos/seed/${name.replace(/\s+/g,'').toLowerCase()}/400/300`;

    const editing = this.editingProduct();
    if (editing) {
      this.productService.updateProduct(editing.id, { name, description, price: +price, category, stock: +stock, image });
    } else {
      this.productService.addProduct({
        name, description, price: +price, category, stock: +stock, image,
        sellerId: this.sellerId, sellerName: this.sellerName, rating: 0, reviews: 0
      });
    }
    this.closeModal();
  }

  confirmDelete(id: number): void {
    this.deleteConfirm.set(id);
  }

  doDelete(id: number): void {
    this.productService.deleteProduct(id);
    this.deleteConfirm.set(null);
  }

  cancelDelete(): void {
    this.deleteConfirm.set(null);
  }

  stockClass(stock: number): string {
    if (stock === 0) return 'badge-danger';
    if (stock < 10) return 'badge-warning';
    return 'badge-success';
  }
}
