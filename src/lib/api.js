let inMemoryToken = null;
function setApiAuthToken(token) {
  inMemoryToken = token;
}
function getApiAuthToken() {
  return inMemoryToken;
}
async function request(path, init = {}) {
  const headers = new Headers(init.headers);
  headers.set("X-Requested-With", "XMLHttpRequest");
  if (!headers.has("Content-Type") && init.body) {
    headers.set("Content-Type", "application/json");
  }
  if (inMemoryToken) {
    headers.set("Authorization", `Bearer ${inMemoryToken}`);
  }
  const res = await fetch(path, {
    ...init,
    credentials: "same-origin",
    headers
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message = typeof data.error === "string" && data.error ? data.error : `Request failed (${res.status})`;
    throw new Error(message);
  }
  return data;
}
const api = {
  // Storefront
  fetchProducts: (params) => {
    const qs = new URLSearchParams();
    if (params?.department) qs.set("department", params.department);
    if (params?.category) qs.set("category", params.category);
    if (params?.search) qs.set("search", params.search);
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    return request(`/api/products${suffix}`);
  },
  subscribeNewsletter: (email) => request("/api/newsletter", {
    method: "POST",
    body: JSON.stringify({ email })
  }),
  placeOrder: (payload) => request("/api/orders", {
    method: "POST",
    body: JSON.stringify(payload)
  }),
  lookupOrder: (orderNumber, email) => {
    const qs = new URLSearchParams({ orderNumber });
    if (email) qs.set("email", email);
    return request(`/api/orders/lookup?${qs.toString()}`);
  },
  // Customer Auth
  register: (payload) => request("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(payload)
  }),
  login: (payload) => request("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(payload)
  }),
  logout: () => request("/api/auth/logout", {
    method: "POST"
  }),
  fetchSession: () => request("/api/auth/session"),
  fetchMe: () => request("/api/auth/me"),
  changePassword: (payload) => request("/api/auth/change-password", {
    method: "POST",
    body: JSON.stringify(payload)
  }),
  forgotPassword: (email) => request(
    "/api/auth/forgot-password",
    {
      method: "POST",
      body: JSON.stringify({ email })
    }
  ),
  syncWishlist: (productIds) => request("/api/wishlist", {
    method: "PUT",
    body: JSON.stringify({ productIds })
  }),
  // Admin Bootstrap & Auth
  getAdminStatus: () => request("/api/admin/status"),
  claimAdmin: (payload) => request("/api/admin/claim", {
    method: "POST",
    body: JSON.stringify(payload)
  }),
  adminLogin: (payload) => request("/api/admin/login", {
    method: "POST",
    body: JSON.stringify(payload)
  }),
  // Admin Dashboard & CRUD
  fetchAdminDashboard: () => request("/api/admin/dashboard"),
  fetchAdminProducts: () => request("/api/admin/products"),
  createProduct: (payload) => request("/api/admin/products", {
    method: "POST",
    body: JSON.stringify(payload)
  }),
  updateProduct: (id, payload) => request(`/api/admin/products/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(payload)
  }),
  deleteProduct: (id) => request(`/api/admin/products/${encodeURIComponent(id)}`, {
    method: "DELETE"
  }),
  fetchAdminOrders: () => request("/api/admin/orders"),
  updateOrderStatus: (id, status) => request(`/api/admin/orders/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify({ status })
  }),
  fetchAdminCustomers: () => request("/api/admin/customers"),
  fetchAdminSubscribers: () => request("/api/admin/subscribers"),
  deleteSubscriber: (id) => request(`/api/admin/subscribers/${encodeURIComponent(id)}`, {
    method: "DELETE"
  })
};
export {
  api,
  getApiAuthToken,
  setApiAuthToken
};
