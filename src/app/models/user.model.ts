export interface User {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'seller' | 'customer';
  status: 'active' | 'inactive';
  createdAt: Date;
}
