import { Component, inject, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ProductService } from '../../services/product.service';
import { AuthService } from '../../services/auth.service';
import { Product } from '../../models/product.model';

interface ProductForm {
  name: string;
  description: string;
  price: number | null;
  category: string;
  stock: number | null;
  image: string;
  sellerId: number | null;
}

@Component({
  selector: 'app-inventory-management',
  imports: [FormsModule, RouterLink],
  templateUrl: './inventory-management.html',
  styleUrl: './inventory-management.css'
})
export class InventoryManagement {
  productService = inject(ProductService);
  private auth = inject(AuthService);

  showModal = signal(false);
  editingProduct = signal<Product | null>(null);
  deleteConfirm = signal<number | null>(null);
  search = signal('');
  sellerFilter = signal<number | 'All'>('All');

  formData: ProductForm = this.emptyForm();
  formError = signal('');

  categories = ['Electronics', 'Clothing', 'Books', 'Home & Garden', 'Sports', 'Other'];

  /** True for admins, who can view and manage inventory across every seller. */
  isAdmin = computed(() => this.auth.currentUser()?.role === 'admin');

  /** The logged-in seller's own storefront id; null for admins (they aren't scoped to one). */
  mySellerId = computed(() => this.auth.currentUser()?.sellerId ?? null);

  /** A seller account with no storefront linked yet — nothing to manage until an admin assigns one. */
  unassignedSeller = computed(() => !this.isAdmin() && this.mySellerId() == null);

  mySellerName = computed(() => this.productService.getSellers().find(s => s.id === this.mySellerId())?.name ?? '');

  sellers = computed(() => this.productService.getSellers());

  myProducts = computed(() => {
    const q = this.search().toLowerCase();
    const admin = this.isAdmin();
    const scoped = admin
      ? this.productService.products()
      : this.productService.getSellerProducts(this.mySellerId() ?? -1);

    const sellerScoped = admin && this.sellerFilter() !== 'All'
      ? scoped.filter(p => p.sellerId === this.sellerFilter())
      : scoped;

    return sellerScoped.filter(p =>
      !q || p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q) ||
      (admin && p.sellerName.toLowerCase().includes(q))
    );
  });

  emptyForm(): ProductForm {
    return {
      name: '', description: '', price: null, category: 'Electronics', stock: null, image: '',
      sellerId: this.isAdmin() ? (this.sellers()[0]?.id ?? null) : this.mySellerId()
    };
  }

  openAdd(): void {
    this.editingProduct.set(null);
    this.formData = this.emptyForm();
    this.formError.set('');
    this.showModal.set(true);
  }

  /** Defense-in-depth: even though the UI only ever offers actions on `myProducts()`, never mutate a product this user doesn't own. */
  private canManage(product: Product): boolean {
    return this.isAdmin() || product.sellerId === this.mySellerId();
  }

  openEdit(product: Product): void {
    if (!this.canManage(product)) return;
    this.editingProduct.set(product);
    this.formData = {
      name: product.name,
      description: product.description,
      price: product.price,
      category: product.category,
      stock: product.stock,
      image: product.image,
      sellerId: product.sellerId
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

    const sellerId = this.isAdmin() ? this.formData.sellerId : this.mySellerId();
    if (sellerId == null) {
      this.formError.set('Please select a seller for this product.');
      return;
    }
    const sellerName = this.productService.getSellers().find(s => s.id === sellerId)?.name
      ?? this.mySellerName();

    const image = this.formData.image.trim() ||
      `https://picsum.photos/seed/${name.replace(/\s+/g,'').toLowerCase()}/400/300`;

    const editing = this.editingProduct();
    if (editing) {
      if (!this.canManage(editing)) {
        this.formError.set('You do not have permission to edit this product.');
        return;
      }
      this.productService.updateProduct(editing.id, { name, description, price: +price, category, stock: +stock, image, sellerId, sellerName });
    } else {
      this.productService.addProduct({
        name, description, price: +price, category, stock: +stock, image,
        sellerId, sellerName, rating: 0, reviews: 0
      });
    }
    this.closeModal();
  }

  confirmDelete(id: number): void {
    this.deleteConfirm.set(id);
  }

  doDelete(id: number): void {
    const product = this.productService.getById(id);
    if (!product || !this.canManage(product)) {
      this.deleteConfirm.set(null);
      return;
    }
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
