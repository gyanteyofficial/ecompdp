export interface User {
  id: number;
  name: string;
  email: string;
  /** Demo-only plaintext password; this app has no backend, so credentials are never sent over the network. */
  password: string;
  role: 'admin' | 'seller' | 'customer';
  status: 'active' | 'inactive';
  createdAt: Date;
  /** Links a 'seller' role user to their storefront in ProductService (Product.sellerId). Unused for admin/customer. */
  sellerId?: number;
}
