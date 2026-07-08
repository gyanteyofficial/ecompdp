# ShopEase — eCommerce App

An Angular 22 ecommerce application with buyer and seller functionality.

## Stack
- **Framework**: Angular 22 (standalone components, signals)
- **State**: Angular Signals (no external state library)
- **Styling**: Custom CSS with design tokens (no UI framework)
- **Data**: In-memory services (no backend required)

## Features
1. **Product Listing** — searchable, filterable grid with categories and sorting
2. **Shopping Cart** — quantity controls, running totals, persistent during session
3. **Checkout** — shipping information form with validation
4. **Payment** — credit card, PayPal, and Apple Pay UI (simulated)
5. **Order Success** — confirmation with order tracking status
6. **Seller Dashboard** — revenue stats, product overview, low stock alerts, order history
7. **Inventory Management** — full CRUD for seller's products with modal form

## Routes
- `/` — Product listing (shop)
- `/cart` — Shopping cart
- `/checkout` — Shipping form
- `/payment` — Payment page
- `/order-success` — Order confirmation
- `/seller` — Seller dashboard
- `/seller/inventory` — Inventory management

## Running
```bash
npm start
# or
ng serve --host 0.0.0.0 --port 5000
```

## User preferences
- Keep existing Angular project structure
- Use standalone components with signals
