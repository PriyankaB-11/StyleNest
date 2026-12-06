import type {
  AdminBootstrapStatus,
  AdminCustomerRecord,
  AdminDashboardSummary,
  OrderRecord,
  OrderStatus,
  Product,
  ShippingAddress,
  SubscriberRecord,
  UserProfile,
} from '../types/store';

let inMemoryToken: string | null = null;

export function setApiAuthToken(token: string | null): void {
  inMemoryToken = token;
}

export function getApiAuthToken(): string | null {
  return inMemoryToken;
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set('X-Requested-With', 'XMLHttpRequest');
  if (!headers.has('Content-Type') && init.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (inMemoryToken) {
    headers.set('Authorization', `Bearer ${inMemoryToken}`);
  }

  const res = await fetch(path, {
    ...init,
    credentials: 'same-origin',
    headers,
  });

  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok) {
    const message =
      typeof data.error === 'string' && data.error
        ? data.error
        : `Request failed (${res.status})`;
    throw new Error(message);
  }
  return data as T;
}

export const api = {
  // Storefront
  fetchProducts: (params?: { department?: string; category?: string; search?: string }) => {
    const qs = new URLSearchParams();
    if (params?.department) qs.set('department', params.department);
    if (params?.category) qs.set('category', params.category);
    if (params?.search) qs.set('search', params.search);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return request<{ products: Product[] }>(`/api/products${suffix}`);
  },

  subscribeNewsletter: (email: string) =>
    request<{ subscriber: SubscriberRecord }>('/api/newsletter', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),

  placeOrder: (payload: {
    shipping: ShippingAddress;
    items: Array<{ productId: string; color: string; size: string; quantity: number }>;
  }) =>
    request<{ order: OrderRecord }>('/api/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  lookupOrder: (orderNumber: string, email?: string) => {
    const qs = new URLSearchParams({ orderNumber });
    if (email) qs.set('email', email);
    return request<{ order: OrderRecord }>(`/api/orders/lookup?${qs.toString()}`);
  },

  // Customer Auth
  register: (payload: { name: string; email: string; password: string }) =>
    request<{ token: string; user: UserProfile }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  login: (payload: { email: string; password: string }) =>
    request<{
      token: string;
      user: UserProfile;
      orders: OrderRecord[];
      wishlistIds: string[];
    }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  logout: () =>
    request<{ ok: boolean }>('/api/auth/logout', {
      method: 'POST',
    }),

  fetchSession: () =>
    request<{
      authenticated: boolean;
      user: UserProfile | null;
      orders: OrderRecord[];
      wishlistIds: string[];
    }>('/api/auth/session'),

  fetchMe: () =>
    request<{
      user: UserProfile;
      orders: OrderRecord[];
      wishlistIds: string[];
    }>('/api/auth/me'),

  changePassword: (payload: { currentPassword: string; newPassword: string }) =>
    request<{ ok: boolean; token: string }>('/api/auth/change-password', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  forgotPassword: (email: string) =>
    request<{ ok: boolean; emailServiceConfigured: boolean; message: string }>(
      '/api/auth/forgot-password',
      {
        method: 'POST',
        body: JSON.stringify({ email }),
      },
    ),

  syncWishlist: (productIds: string[]) =>
    request<{ wishlistIds: string[] }>('/api/wishlist', {
      method: 'PUT',
      body: JSON.stringify({ productIds }),
    }),

  // Admin Bootstrap & Auth
  getAdminStatus: () => request<AdminBootstrapStatus>('/api/admin/status'),

  claimAdmin: (payload: { name: string; email: string; password: string }) =>
    request<{ token: string; user: UserProfile }>('/api/admin/claim', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  adminLogin: (payload: { email?: string; password: string }) =>
    request<{ token: string; user: UserProfile }>('/api/admin/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Admin Dashboard & CRUD
  fetchAdminDashboard: () => request<AdminDashboardSummary>('/api/admin/dashboard'),

  fetchAdminProducts: () => request<{ products: Product[] }>('/api/admin/products'),

  createProduct: (payload: Partial<Product> & { stock: number }) =>
    request<{ product: Product }>('/api/admin/products', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateProduct: (id: string, payload: Partial<Product>) =>
    request<{ product: Product }>(`/api/admin/products/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  deleteProduct: (id: string) =>
    request<{ deleted: boolean }>(`/api/admin/products/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  fetchAdminOrders: () => request<{ orders: OrderRecord[] }>('/api/admin/orders'),

  updateOrderStatus: (id: string, status: OrderStatus) =>
    request<{ order: OrderRecord }>(`/api/admin/orders/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  fetchAdminCustomers: () =>
    request<{ customers: AdminCustomerRecord[] }>('/api/admin/customers'),

  fetchAdminSubscribers: () =>
    request<{ subscribers: SubscriberRecord[] }>('/api/admin/subscribers'),

  deleteSubscriber: (id: string) =>
    request<{ deleted: boolean }>(`/api/admin/subscribers/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),
};
