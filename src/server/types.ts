export type Department = 'men' | 'women';

export type ProductCategory =
  | 'outerwear'
  | 'tailoring'
  | 'knitwear'
  | 'dresses'
  | 'accessories';

export type OrderStatus =
  | 'confirmed'
  | 'preparing'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export type UserRole = 'customer' | 'admin';

export interface ProductColorOption {
  name: string;
  swatchClass: string;
}

export interface ProductSizeOption {
  label: string;
  available: boolean;
}

export interface ServerProduct {
  id: string;
  name: string;
  subtitle: string;
  department: Department;
  category: ProductCategory;
  categoryLabel: string;
  price: number;
  stock: number;
  isNewArrival: boolean;
  isFeatured: boolean;
  collectionKicker: string;
  description: string;
  composition: string;
  origin: string;
  image: string;
  gallery: string[];
  colors: ProductColorOption[];
  sizes: ProductSizeOption[];
  defaultSize: string;
  createdAt: string;
}

export interface ServerUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  passwordHash: string;
  createdAt: string;
}

export interface PublicUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  createdAt: string;
}

export interface ShippingAddress {
  email: string;
  firstName: string;
  lastName: string;
  street: string;
  city: string;
  state: string;
  postalCode: string;
}

export interface OrderItemRecord {
  productId: string;
  name: string;
  color: string;
  size: string;
  price: number;
  quantity: number;
  image: string;
}

export interface ServerOrder {
  id: string;
  orderNumber: string;
  userId: string | null;
  customerEmail: string;
  customerName: string;
  shippingAddress: ShippingAddress;
  items: OrderItemRecord[];
  subtotal: number;
  shippingFee: number;
  total: number;
  status: OrderStatus;
  estimatedDelivery: string;
  createdAt: string;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  createdAt: string;
}

export interface AuthTokenPayload {
  sub: string;
  email: string;
  name: string;
  role: UserRole;
  exp: number;
}
