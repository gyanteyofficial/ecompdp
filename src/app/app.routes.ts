import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./components/product-list/product-list').then(m => m.ProductList)
  },
  {
    path: 'cart',
    loadComponent: () => import('./components/cart/cart').then(m => m.Cart)
  },
  {
    path: 'checkout',
    loadComponent: () => import('./components/checkout/checkout').then(m => m.Checkout)
  },
  {
    path: 'payment',
    loadComponent: () => import('./components/payment/payment').then(m => m.Payment)
  },
  {
    path: 'order-success',
    loadComponent: () => import('./components/order-success/order-success').then(m => m.OrderSuccess)
  },
  {
    path: 'seller',
    loadComponent: () => import('./components/seller-dashboard/seller-dashboard').then(m => m.SellerDashboard)
  },
  {
    path: 'seller/inventory',
    loadComponent: () => import('./components/inventory-management/inventory-management').then(m => m.InventoryManagement)
  },
  {
    path: 'users',
    loadComponent: () => import('./components/user-management/user-management').then(m => m.UserManagement)
  },
  {
    path: 'customers',
    loadComponent: () => import('./components/customer-management/customer-management').then(m => m.CustomerManagement)
  },
  { path: '**', redirectTo: '' }
];
