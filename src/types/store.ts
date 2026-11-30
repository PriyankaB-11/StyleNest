export type PageRoute =
  | 'home'
  | 'men'
  | 'women'
  | 'product'
  | 'search'
  | 'cart'
  | 'checkout'
  | 'confirmation'
  | 'account'
  | 'admin'
  | 'privacy'
  | 'terms'
  | 'about'
  | 'contact'
  | 'not-found';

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

export interface ProductColorOption {
  name: string;
  swatchClass: string;
}

export interface Product {
  id: string;
  name: string;
  subtitle: string;
  department: Department;
  category: ProductCategory;
  categoryLabel: string;
  price: number;
  stock?: number;
  isNewArrival?: boolean;
  isFeatured?: boolean;
  collectionKicker: string;
  description: string;
  composition: string;
  origin: string;
  image: string;
  gallery: string[];
  colors: ProductColorOption[];
  sizes: { label: string; available: boolean }[];
  defaultSize: string;
}

export interface CartItem {
  productId: string;
  name: string;
  color: string;
  size: string;
  price: number;
  quantity: number;
  image: string;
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

export interface OrderReceipt {
  id?: string;
  orderNumber: string;
  dateLabel: string;
  estimatedDelivery: string;
  status?: OrderStatus;
  shipping: ShippingAddress;
  items: CartItem[];
  subtotal: number;
  shippingFee: number;
  total: number;
  createdAt?: string;
}

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: 'customer' | 'admin';
  createdAt: string;
}

export interface AdminCustomerRecord extends UserProfile {
  orderCount: number;
  totalSpent: number;
}

export interface SubscriberRecord {
  id: string;
  email: string;
  createdAt: string;
}

export interface AdminDashboardSummary {
  storageMode: 'supabase' | 'local';
  metrics: {
    totalRevenue: number;
    totalOrders: number;
    totalProducts: number;
    totalCustomers: number;
    totalSubscribers: number;
    lowStockCount: number;
  };
  statusCounts: Record<OrderStatus, number>;
  revenueByDepartment: { men: number; women: number };
  recentOrders: OrderRecord[];
  lowStockProducts: Product[];
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  userId: string | null;
  customerEmail: string;
  customerName: string;
  shippingAddress: ShippingAddress;
  items: CartItem[];
  subtotal: number;
  shippingFee: number;
  total: number;
  status: OrderStatus;
  estimatedDelivery: string;
  createdAt: string;
}

export interface AdminBootstrapStatus {
  envPasscodeConfigured: boolean;
  adminClaimed: boolean;
  storageMode: 'supabase' | 'local';
}
