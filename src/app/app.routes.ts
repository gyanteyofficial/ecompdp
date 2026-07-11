import { Routes } from '@angular/router';
import { authGuard } from './services/auth.guard';
import { roleGuard } from './services/role.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./components/product-list/product-list').then(m => m.ProductList)
  },
  {
    path: 'login',
    loadComponent: () => import('./components/login/login').then(m => m.Login)
  },
  {
    path: 'signup',
    loadComponent: () => import('./components/signup/signup').then(m => m.Signup)
  },
  {
    path: 'cart',
    loadComponent: () => import('./components/cart/cart').then(m => m.Cart)
  },
  {
    path: 'checkout',
    canActivate: [authGuard],
    loadComponent: () => import('./components/checkout/checkout').then(m => m.Checkout)
  },
  {
    path: 'payment',
    canActivate: [authGuard],
    loadComponent: () => import('./components/payment/payment').then(m => m.Payment)
  },
  {
    path: 'order-success',
    loadComponent: () => import('./components/order-success/order-success').then(m => m.OrderSuccess)
  },
  {
    path: 'seller',
    canActivate: [roleGuard(['seller', 'admin'])],
    loadComponent: () => import('./components/seller-dashboard/seller-dashboard').then(m => m.SellerDashboard)
  },
  {
    path: 'seller/inventory',
    canActivate: [roleGuard(['seller', 'admin'])],
    loadComponent: () => import('./components/inventory-management/inventory-management').then(m => m.InventoryManagement)
  },
  {
    path: 'users',
    canActivate: [roleGuard(['admin'])],
    loadComponent: () => import('./components/user-management/user-management').then(m => m.UserManagement)
  },
  {
    path: 'customers',
    canActivate: [roleGuard(['admin'])],
    loadComponent: () => import('./components/customer-management/customer-management').then(m => m.CustomerManagement)
  },
  {
    path: 'orders',
    canActivate: [authGuard],
    loadComponent: () => import('./components/order-management/order-management').then(m => m.OrderManagement)
  },
  { path: '**', redirectTo: '' }
];
