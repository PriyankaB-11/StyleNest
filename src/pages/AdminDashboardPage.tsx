import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { formatCurrency } from '../data/catalog';
import { api } from '../lib/api';
import type {
  AdminBootstrapStatus,
  AdminCustomerRecord,
  AdminDashboardSummary,
  Department,
  OrderRecord,
  OrderStatus,
  PageRoute,
  Product,
  ProductCategory,
  SubscriberRecord,
} from '../types/store';
import { EditorialImage } from '../components/EditorialImage';

interface AdminDashboardPageProps {
  onNavigate: (route: PageRoute) => void;
  onCatalogMutated: () => Promise<void>;
}

type AdminTab = 'overview' | 'catalog' | 'orders' | 'customers' | 'subscribers';

const ORDER_STATUS_OPTIONS: { value: OrderStatus; label: string }[] = [
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'preparing', label: 'Preparing Shipment' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
];

const DEFAULT_NEW_PRODUCT = {
  name: '',
  subtitle: '',
  department: 'women' as Department,
  category: 'outerwear' as ProductCategory,
  price: '480',
  stock: '12',
  collectionKicker: 'Autumn / Winter Atelier',
  description: '',
  composition: '100% Italian Virgin Wool.',
  origin: 'Crafted in Milan, Italy.',
  image: '/src/assets/images/cashmere_belted_coat_1795928631291.jpg',
  isNewArrival: true,
};

export function AdminDashboardPage({
  onNavigate,
  onCatalogMutated,
}: AdminDashboardPageProps) {
  const { isAdmin, user, authReady, adminLogin, claimAdmin, logout } = useAuth();

  const [bootstrap, setBootstrap] = useState<AdminBootstrapStatus | null>(null);
  const [authEmail, setAuthEmail] = useState('');
  const [authName, setAuthName] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [summary, setSummary] = useState<AdminDashboardSummary | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [customers, setCustomers] = useState<AdminCustomerRecord[]>([]);
  const [subscribers, setSubscribers] = useState<SubscriberRecord[]>([]);

  const [catalogSearch, setCatalogSearch] = useState('');
  const [catalogDept, setCatalogDept] = useState<'all' | 'men' | 'women'>('all');
  const [orderStatusFilter, setOrderStatusFilter] = useState<'all' | OrderStatus>('all');
  const [selectedOrder, setSelectedOrder] = useState<OrderRecord | null>(null);

  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [productForm, setProductForm] = useState(DEFAULT_NEW_PRODUCT);
  const [savingProduct, setSavingProduct] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [confirmDeleteProductId, setConfirmDeleteProductId] = useState<string | null>(null);
  const [confirmDeleteSubscriberId, setConfirmDeleteSubscriberId] = useState<string | null>(null);

  useEffect(() => {
    if (!isAdmin) {
      api
        .getAdminStatus()
        .then(setBootstrap)
        .catch(() => {
          setBootstrap({
            envPasscodeConfigured: false,
            adminClaimed: false,
            storageMode: 'local',
          });
        });
    }
  }, [isAdmin]);

  const loadAdminData = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    setError(null);
    try {
      const [dashRes, prodRes, ordRes, custRes, subRes] = await Promise.all([
        api.fetchAdminDashboard(),
        api.fetchAdminProducts(),
        api.fetchAdminOrders(),
        api.fetchAdminCustomers(),
        api.fetchAdminSubscribers(),
      ]);
      setSummary(dashRes);
      setProducts(prodRes.products);
      setOrders(ordRes.orders);
      setCustomers(custRes.customers);
      setSubscribers(subRes.subscribers);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load admin workspace.');
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  const handleClaimOrLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSubmitting(true);
    try {
      const shouldClaim =
        bootstrap && !bootstrap.envPasscodeConfigured && !bootstrap.adminClaimed;
      if (shouldClaim) {
        await claimAdmin(authName, authEmail, authPassword);
      } else {
        await adminLogin(authEmail, authPassword);
      }
      setAuthPassword('');
      setShowPassword(false);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Admin authentication failed.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const isSafeImagePath = (url: string): boolean => {
    const trimmed = url.trim();
    if (!trimmed) return false;
    if (trimmed.startsWith('/')) return !trimmed.startsWith('//');
    try {
      const parsed = new URL(trimmed);
      return parsed.protocol === 'https:' || parsed.protocol === 'http:';
    } catch {
      return false;
    }
  };

  const openCreateModal = () => {
    setEditingProductId(null);
    setProductForm(DEFAULT_NEW_PRODUCT);
    setModalError(null);
    setProductModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProductId(product.id);
    setModalError(null);
    setProductForm({
      name: product.name,
      subtitle: product.subtitle,
      department: product.department,
      category: product.category,
      price: String(product.price),
      stock: String(product.stock ?? 10),
      collectionKicker: product.collectionKicker,
      description: product.description,
      composition: product.composition,
      origin: product.origin,
      image: product.image,
      isNewArrival: Boolean(product.isNewArrival),
    });
    setProductModalOpen(true);
  };

  const handleSaveProduct = async (e: FormEvent) => {
    e.preventDefault();
    setModalError(null);
    setError(null);
    if (!isSafeImagePath(productForm.image)) {
      setModalError('Please enter a valid https:// URL or root-relative /src/assets/... image path.');
      return;
    }
    const parsedStock = Number.parseInt(productForm.stock, 10);
    setSavingProduct(true);
    try {
      const payload = {
        name: productForm.name.trim(),
        subtitle: productForm.subtitle.trim(),
        department: productForm.department,
        category: productForm.category,
        price: Number(productForm.price),
        stock: Number.isNaN(parsedStock) ? 0 : Math.max(0, parsedStock),
        collectionKicker: productForm.collectionKicker.trim(),
        description: productForm.description.trim(),
        composition: productForm.composition.trim(),
        origin: productForm.origin.trim(),
        image: productForm.image.trim(),
        isNewArrival: productForm.isNewArrival,
      };
      if (editingProductId) {
        await api.updateProduct(editingProductId, payload);
        setStatusNotice(`Updated "${payload.name}" in catalog.`);
      } else {
        await api.createProduct(payload);
        setStatusNotice(`Added "${payload.name}" to catalog.`);
      }
      setProductModalOpen(false);
      await Promise.all([loadAdminData(), onCatalogMutated()]);
    } catch (err) {
      setModalError(err instanceof Error ? err.message : 'Unable to save product.');
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    try {
      await api.deleteProduct(id);
      setConfirmDeleteProductId(null);
      setStatusNotice('Piece removed from catalog.');
      await Promise.all([loadAdminData(), onCatalogMutated()]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete product.');
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, status: OrderStatus) => {
    try {
      await api.updateOrderStatus(orderId, status);
      await loadAdminData();
      if (selectedOrder?.id === orderId) {
        setSelectedOrder((prev) => (prev ? { ...prev, status } : null));
      }
      setStatusNotice(`Order status updated to "${status}".`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update order status.');
    }
  };

  const handleDeleteSubscriber = async (id: string) => {
    try {
      await api.deleteSubscriber(id);
      setConfirmDeleteSubscriberId(null);
      setStatusNotice('Subscriber removed.');
      await loadAdminData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to remove subscriber.');
    }
  };

  const exportSubscribersCsv = () => {
    const header = 'Email,Subscribed At\n';
    const rows = subscribers
      .map((s) => `${s.email},${s.createdAt}`)
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'stylenest-subscribers.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const filteredProducts = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    return products.filter((p) => {
      if (catalogDept !== 'all' && p.department !== catalogDept) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q)
      );
    });
  }, [products, catalogSearch, catalogDept]);

  const filteredOrders = useMemo(() => {
    if (orderStatusFilter === 'all') return orders;
    return orders.filter((o) => o.status === orderStatusFilter);
  }, [orders, orderStatusFilter]);

  if (!authReady) {
    return (
      <div className="max-w-md mx-auto w-full px-4 py-14 md:py-24 text-center">
        <p className="font-label text-label-sm uppercase tracking-widest text-secondary mb-2">
          StyleNest Operations
        </p>
        <p className="font-body text-body-md text-on-surface-variant">
          Verifying administrator session...
        </p>
      </div>
    );
  }

  if (!isAdmin) {
    const isFirstRunClaim =
      bootstrap && !bootstrap.envPasscodeConfigured && !bootstrap.adminClaimed;

    return (
      <div className="max-w-md mx-auto w-full px-4 py-14 md:py-24">
        <div className="bg-surface-container-low border border-outline-variant p-7 sm:p-9">
          <p className="font-label text-label-sm uppercase tracking-widest text-secondary mb-2">
            StyleNest Operations
          </p>
          <h1 className="font-headline text-headline-lg text-on-surface mb-2">
            {isFirstRunClaim ? 'Claim Admin Access' : 'Admin Sign In'}
          </h1>
          <p className="font-body text-body-md text-on-surface-variant mb-6">
            {isFirstRunClaim
              ? 'First-run setup: create your owner credentials to manage catalog pieces, orders, and client lists.'
              : 'Enter your administrator credentials to access the StyleNest management console.'}
          </p>

          {authError && (
            <div
              role="alert"
              className="mb-5 p-3 bg-error-container text-on-error-container font-body text-body-sm"
            >
              {authError}
            </div>
          )}

          <form onSubmit={handleClaimOrLogin} className="flex flex-col gap-4">
            {isFirstRunClaim && (
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm uppercase tracking-wider text-on-surface">
                  Owner Name
                </span>
                <input
                  type="text"
                  required
                  autoComplete="name"
                  placeholder="Atelier Administrator"
                  value={authName}
                  onChange={(e) => setAuthName(e.target.value)}
                  className="w-full bg-surface-container-lowest border border-outline-variant rounded-sm px-4 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
                />
              </label>
            )}

            {(!bootstrap?.envPasscodeConfigured || isFirstRunClaim) && (
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm uppercase tracking-wider text-on-surface">
                  Admin Email
                </span>
                <input
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="admin@stylenest.com"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  className="w-full bg-surface-container-lowest border border-outline-variant rounded-sm px-4 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
                />
              </label>
            )}

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm uppercase tracking-wider text-on-surface">
                {bootstrap?.envPasscodeConfigured ? 'Admin Passcode' : 'Password'}
              </span>
              <div className="relative flex items-center">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete={isFirstRunClaim ? 'new-password' : 'current-password'}
                  minLength={bootstrap?.envPasscodeConfigured ? 1 : 8}
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  placeholder={
                    isFirstRunClaim ? 'Choose password (8+ characters)' : 'Enter password'
                  }
                  className="w-full bg-surface-container-lowest border border-outline-variant rounded-sm pl-4 pr-11 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  className="absolute right-1.5 w-9 h-9 inline-flex items-center justify-center text-on-surface-variant hover:text-on-surface"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </label>

            <button
              type="submit"
              disabled={authSubmitting}
              className="mt-2 w-full bg-primary text-on-primary py-3.5 rounded-sm font-label text-label-md uppercase tracking-widest hover:bg-primary-container transition-colors disabled:opacity-60"
            >
              {authSubmitting
                ? 'Verifying...'
                : isFirstRunClaim
                  ? 'Initialize Admin Account'
                  : 'Sign In to Dashboard'}
            </button>
          </form>

          <a
            href="#home"
            onClick={(e) => {
              if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                e.preventDefault();
                onNavigate('home');
              }
            }}
            className="mt-5 block w-full py-2 text-center font-label text-label-sm uppercase tracking-wider text-on-surface-variant hover:text-on-surface underline underline-offset-4"
          >
            Return to Storefront
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 md:py-12">
      {/* Top Breadcrumb Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-outline-variant mb-8">
        <div>
          <p className="font-label text-label-sm uppercase tracking-widest text-secondary mb-1">
            StyleNest / Atelier Console
          </p>
          <h1 className="font-headline text-headline-lg text-on-surface">
            Administration Dashboard
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <span className="font-body text-body-sm text-on-surface-variant hidden md:inline">
            Signed in as {user?.email}
          </span>
          <button
            type="button"
            onClick={openCreateModal}
            className="px-5 py-2.5 bg-primary text-on-primary rounded-sm font-label text-label-sm uppercase tracking-widest hover:bg-primary-container transition-colors whitespace-nowrap"
          >
            + Add Piece
          </button>
          <button
            type="button"
            onClick={logout}
            className="px-4 py-2.5 border border-outline-variant text-on-surface rounded-sm font-label text-label-sm uppercase tracking-widest hover:border-primary transition-colors whitespace-nowrap"
          >
            Sign Out
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-6 p-4 bg-error-container text-on-error-container font-body text-body-md flex items-center justify-between gap-4"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError(null)}
            className="font-label text-label-sm uppercase underline shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {statusNotice && (
        <div
          role="status"
          className="mb-6 p-4 bg-surface-container-low border border-outline-variant text-on-surface font-body text-body-md flex items-center justify-between gap-4"
        >
          <span>{statusNotice}</span>
          <button
            type="button"
            onClick={() => setStatusNotice(null)}
            className="font-label text-label-sm uppercase underline shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3 flex flex-row lg:flex-col gap-1.5 overflow-x-auto pb-2 lg:pb-0 border-b lg:border-b-0 lg:border-r border-outline-variant lg:pr-6">
          {(
            [
              { id: 'overview', label: 'Overview', icon: 'dashboard' },
              { id: 'catalog', label: `Catalog (${products.length})`, icon: 'inventory_2' },
              { id: 'orders', label: `Orders (${orders.length})`, icon: 'receipt_long' },
              { id: 'customers', label: `Customers (${customers.length})`, icon: 'group' },
              { id: 'subscribers', label: `Subscribers (${subscribers.length})`, icon: 'mail' },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-3 px-4 py-2.5 text-left font-label text-label-md uppercase tracking-wider transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-primary text-on-primary'
                    : 'text-on-surface hover:bg-surface-container-low'
                }`}
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  {tab.icon}
                </span>
                <span>{tab.label}</span>
              </button>
            );
          })}

          <a
            href="#home"
            onClick={(e) => {
              if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                e.preventDefault();
                onNavigate('home');
              }
            }}
            className="inline-flex items-center gap-3 px-4 py-2.5 text-left font-label text-label-md uppercase tracking-wider text-secondary hover:bg-surface-container-low transition-colors whitespace-nowrap shrink-0 lg:mt-4"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              storefront
            </span>
            <span>View Storefront</span>
          </a>
        </aside>

        {/* Main Admin Content */}
        <div className="lg:col-span-9 min-w-0">
          {loading && !summary ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="h-28 bg-surface-container-low border border-outline-variant/60 animate-pulse"
                />
              ))}
            </div>
          ) : null}

          {activeTab === 'overview' && summary && (
            <div className="flex flex-col gap-8">
              {/* 4-Card KPI Strip */}
              <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
                <div className="bg-surface-container-low border border-outline-variant/70 p-5">
                  <p className="font-label text-label-sm uppercase tracking-wider text-secondary mb-2">
                    Total Revenue
                  </p>
                  <p className="font-headline text-headline-lg text-on-surface tabular-nums">
                    {formatCurrency(summary.metrics.totalRevenue)}
                  </p>
                </div>

                <div className="bg-surface-container-low border border-outline-variant/70 p-5">
                  <p className="font-label text-label-sm uppercase tracking-wider text-secondary mb-2">
                    Total Orders
                  </p>
                  <p className="font-headline text-headline-lg text-on-surface tabular-nums">
                    {summary.metrics.totalOrders}
                  </p>
                </div>

                <div className="bg-surface-container-low border border-outline-variant/70 p-5">
                  <p className="font-label text-label-sm uppercase tracking-wider text-secondary mb-2">
                    Catalog Pieces
                  </p>
                  <p className="font-headline text-headline-lg text-on-surface tabular-nums">
                    {summary.metrics.totalProducts}
                  </p>
                  <p className="font-body text-body-sm text-on-surface-variant mt-1 tabular-nums">
                    {summary.metrics.lowStockCount} low stock (&le; 8)
                  </p>
                </div>

                <div className="bg-surface-container-low border border-outline-variant/70 p-5">
                  <p className="font-label text-label-sm uppercase tracking-wider text-secondary mb-2">
                    Client Subscribers
                  </p>
                  <p className="font-headline text-headline-lg text-on-surface tabular-nums">
                    {summary.metrics.totalSubscribers}
                  </p>
                </div>
              </div>

              {/* Department Revenue & Order Status Breakdown */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="border border-outline-variant p-6">
                  <h2 className="font-headline text-headline-sm text-on-surface mb-4 pb-3 border-b border-outline-variant/60">
                    Revenue by Department
                  </h2>
                  <div className="flex flex-col gap-4">
                    <div>
                      <div className="flex justify-between font-body text-body-md mb-1.5">
                        <span>Womenswear</span>
                        <span className="tabular-nums font-medium">
                          {formatCurrency(summary.revenueByDepartment.women)}
                        </span>
                      </div>
                      <div className="h-2 bg-surface-container">
                        <div
                          className="h-full bg-primary"
                          style={{
                            width: `${
                              summary.metrics.totalRevenue > 0
                                ? Math.round(
                                    (summary.revenueByDepartment.women /
                                      summary.metrics.totalRevenue) *
                                      100,
                                  )
                                : 0
                            }%`,
                          }}
                        />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between font-body text-body-md mb-1.5">
                        <span>Menswear</span>
                        <span className="tabular-nums font-medium">
                          {formatCurrency(summary.revenueByDepartment.men)}
                        </span>
                      </div>
                      <div className="h-2 bg-surface-container">
                        <div
                          className="h-full bg-secondary"
                          style={{
                            width: `${
                              summary.metrics.totalRevenue > 0
                                ? Math.round(
                                    (summary.revenueByDepartment.men /
                                      summary.metrics.totalRevenue) *
                                      100,
                                  )
                                : 0
                            }%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="border border-outline-variant p-6">
                  <h2 className="font-headline text-headline-sm text-on-surface mb-4 pb-3 border-b border-outline-variant/60">
                    Low Stock Alerts
                  </h2>
                  {summary.lowStockProducts.length === 0 ? (
                    <p className="font-body text-body-md text-on-surface-variant">
                      All catalog pieces have healthy inventory levels.
                    </p>
                  ) : (
                    <div className="flex flex-col divide-y divide-outline-variant/50">
                      {summary.lowStockProducts.map((p) => (
                        <div
                          key={p.id}
                          className="py-2.5 flex items-center justify-between gap-4"
                        >
                          <div>
                            <p className="font-title text-title-md text-on-surface">
                              {p.name}
                            </p>
                            <p className="font-body text-body-sm text-on-surface-variant">
                              {p.department === 'women' ? 'Women' : 'Men'} · {p.subtitle}
                            </p>
                          </div>
                          <span className="font-mono text-mono-md text-error tabular-nums">
                            {p.stock ?? 0} left
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Recent Orders */}
              <div className="border border-outline-variant">
                <div className="px-6 py-4 border-b border-outline-variant flex items-center justify-between">
                  <h2 className="font-headline text-headline-sm text-on-surface">
                    Recent Orders
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('orders')}
                    className="font-label text-label-sm uppercase tracking-wider text-secondary underline underline-offset-4 hover:text-on-surface"
                  >
                    Manage All Orders
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-outline-variant bg-surface-container-low font-label text-label-sm uppercase tracking-wider text-on-surface-variant">
                        <th className="py-3 px-4">Order</th>
                        <th className="py-3 px-4">Client</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4 text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant/60 font-body text-body-md">
                      {summary.recentOrders.map((order) => (
                        <tr
                          key={order.id}
                          className="hover:bg-surface-container-low/60 transition-colors"
                        >
                          <td className="py-3 px-4 font-mono text-mono-md">
                            {order.orderNumber}
                          </td>
                          <td className="py-3 px-4">
                            <p className="text-on-surface">{order.customerName}</p>
                            <p className="text-body-sm text-on-surface-variant">
                              {order.customerEmail}
                            </p>
                          </td>
                          <td className="py-3 px-4 capitalize text-secondary font-medium">
                            {order.status}
                          </td>
                          <td className="py-3 px-4 text-right tabular-nums">
                            {formatCurrency(order.total)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'catalog' && (
            <div className="flex flex-col gap-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <input
                  type="search"
                  value={catalogSearch}
                  onChange={(e) => setCatalogSearch(e.target.value)}
                  placeholder="Filter pieces by name, color, or category..."
                  className="flex-1 bg-surface-container-lowest border border-outline-variant rounded-sm px-4 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
                />
                <div className="flex items-center gap-2">
                  {(['all', 'women', 'men'] as const).map((dept) => (
                    <button
                      key={dept}
                      type="button"
                      onClick={() => setCatalogDept(dept)}
                      className={`px-4 py-2 font-label text-label-sm uppercase tracking-wider border transition-colors ${
                        catalogDept === dept
                          ? 'bg-primary text-on-primary border-primary'
                          : 'border-outline-variant text-on-surface hover:border-primary'
                      }`}
                    >
                      {dept}
                    </button>
                  ))}
                </div>
              </div>

              <div className="border border-outline-variant overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-outline-variant bg-surface-container-low font-label text-label-sm uppercase tracking-wider text-on-surface-variant">
                      <th className="py-3 px-4">Piece</th>
                      <th className="py-3 px-4">Department</th>
                      <th className="py-3 px-4 text-right">Stock</th>
                      <th className="py-3 px-4 text-right">Price</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant/60 font-body text-body-md">
                    {filteredProducts.map((product) => (
                      <tr
                        key={product.id}
                        className="hover:bg-surface-container-low/60 transition-colors"
                      >
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-12 bg-surface-container shrink-0 overflow-hidden">
                              <EditorialImage
                                src={product.image}
                                alt={product.name}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div>
                              <p className="font-title text-title-md text-on-surface">
                                {product.name}
                              </p>
                              <p className="text-body-sm text-on-surface-variant">
                                {product.subtitle} · {product.categoryLabel}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4 capitalize">
                          {product.department}
                        </td>
                        <td
                          className={`py-3 px-4 text-right tabular-nums ${
                            (product.stock ?? 0) <= 8 ? 'text-error font-medium' : ''
                          }`}
                        >
                          {product.stock ?? 0}
                        </td>
                        <td className="py-3 px-4 text-right tabular-nums">
                          {formatCurrency(product.price)}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="inline-flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => openEditModal(product)}
                              className="font-label text-label-sm uppercase tracking-wider text-on-surface underline underline-offset-4 hover:text-secondary"
                            >
                              Edit
                            </button>
                            {confirmDeleteProductId === product.id ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteProduct(product.id)}
                                  className="font-label text-label-sm uppercase tracking-wider text-error font-medium underline underline-offset-4"
                                >
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteProductId(null)}
                                  className="font-label text-label-sm uppercase tracking-wider text-on-surface-variant underline underline-offset-4"
                                >
                                  Cancel
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteProductId(product.id)}
                                className="font-label text-label-sm uppercase tracking-wider text-error underline underline-offset-4"
                              >
                                Delete
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="flex flex-col gap-6">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setOrderStatusFilter('all')}
                  className={`px-4 py-2 font-label text-label-sm uppercase tracking-wider border transition-colors ${
                    orderStatusFilter === 'all'
                      ? 'bg-primary text-on-primary border-primary'
                      : 'border-outline-variant text-on-surface hover:border-primary'
                  }`}
                >
                  All ({orders.length})
                </button>
                {ORDER_STATUS_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setOrderStatusFilter(opt.value)}
                    className={`px-4 py-2 font-label text-label-sm uppercase tracking-wider border transition-colors ${
                      orderStatusFilter === opt.value
                        ? 'bg-primary text-on-primary border-primary'
                        : 'border-outline-variant text-on-surface hover:border-primary'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <div className="border border-outline-variant overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-outline-variant bg-surface-container-low font-label text-label-sm uppercase tracking-wider text-on-surface-variant">
                      <th className="py-3 px-4">Order</th>
                      <th className="py-3 px-4">Customer</th>
                      <th className="py-3 px-4">Date</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Total</th>
                      <th className="py-3 px-4 text-right">Dossier</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant/60 font-body text-body-md">
                    {filteredOrders.map((order) => (
                      <tr
                        key={order.id}
                        className="hover:bg-surface-container-low/60 transition-colors"
                      >
                        <td className="py-3 px-4 font-mono text-mono-md">
                          {order.orderNumber}
                        </td>
                        <td className="py-3 px-4">
                          <p className="text-on-surface">{order.customerName}</p>
                          <p className="text-body-sm text-on-surface-variant">
                            {order.customerEmail}
                          </p>
                        </td>
                        <td className="py-3 px-4 text-body-sm text-on-surface-variant tabular-nums">
                          {new Date(order.createdAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </td>
                        <td className="py-3 px-4">
                          <select
                            aria-label={`Update status for ${order.orderNumber}`}
                            value={order.status}
                            onChange={(e) =>
                              handleUpdateOrderStatus(
                                order.id,
                                e.target.value as OrderStatus,
                              )
                            }
                            className="bg-surface-container-lowest border border-outline-variant rounded-sm px-2.5 py-1.5 font-body text-body-sm text-on-surface focus:border-primary focus:outline-none"
                          >
                            {ORDER_STATUS_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="py-3 px-4 text-right tabular-nums">
                          {formatCurrency(order.total)}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => setSelectedOrder(order)}
                            className="font-label text-label-sm uppercase tracking-wider text-on-surface underline underline-offset-4 hover:text-secondary"
                          >
                            Inspect
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {selectedOrder && (
                <div className="bg-surface-container-low border border-outline-variant p-6">
                  <div className="flex items-start justify-between gap-4 pb-4 border-b border-outline-variant mb-4">
                    <div>
                      <p className="font-mono text-mono-md text-on-surface">
                        {selectedOrder.orderNumber}
                      </p>
                      <p className="font-body text-body-sm text-on-surface-variant">
                        {selectedOrder.customerName} · {selectedOrder.shippingAddress.street},{' '}
                        {selectedOrder.shippingAddress.city},{' '}
                        {selectedOrder.shippingAddress.state}{' '}
                        {selectedOrder.shippingAddress.postalCode}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedOrder(null)}
                      className="font-label text-label-sm uppercase underline"
                    >
                      Close
                    </button>
                  </div>

                  <div className="flex flex-col gap-3">
                    {selectedOrder.items.map((item, idx) => (
                      <div
                        key={`${selectedOrder.id}-detail-${idx}`}
                        className="flex justify-between text-body-md"
                      >
                        <span>
                          {item.name} ({item.color}, Size {item.size}) × {item.quantity}
                        </span>
                        <span className="tabular-nums">
                          {formatCurrency(item.price * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'customers' && (
            <div className="border border-outline-variant overflow-x-auto">
              {customers.length === 0 ? (
                <div className="p-10 text-center">
                  <p className="font-headline text-headline-sm text-on-surface mb-1">
                    No Registered Customer Accounts Yet
                  </p>
                  <p className="font-body text-body-md text-on-surface-variant">
                    Customer profiles appear here once visitors register an account.
                  </p>
                </div>
              ) : (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-outline-variant bg-surface-container-low font-label text-label-sm uppercase tracking-wider text-on-surface-variant">
                      <th className="py-3 px-4">Client</th>
                      <th className="py-3 px-4">Role</th>
                      <th className="py-3 px-4">Joined</th>
                      <th className="py-3 px-4 text-right">Orders</th>
                      <th className="py-3 px-4 text-right">Lifetime Spend</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant/60 font-body text-body-md">
                    {customers.map((c) => (
                      <tr key={c.id}>
                        <td className="py-3 px-4">
                          <p className="text-on-surface">{c.name}</p>
                          <p className="text-body-sm text-on-surface-variant">{c.email}</p>
                        </td>
                        <td className="py-3 px-4 capitalize">{c.role}</td>
                        <td className="py-3 px-4 text-body-sm text-on-surface-variant tabular-nums">
                          {new Date(c.createdAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </td>
                        <td className="py-3 px-4 text-right tabular-nums">{c.orderCount}</td>
                        <td className="py-3 px-4 text-right tabular-nums">
                          {formatCurrency(c.totalSpent)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {activeTab === 'subscribers' && (
            <div className="flex flex-col gap-4">
              <div className="flex justify-between items-center">
                <p className="font-body text-body-md text-on-surface-variant">
                  Private client list members receiving seasonal lookbooks.
                </p>
                <button
                  type="button"
                  onClick={exportSubscribersCsv}
                  className="px-4 py-2 border border-outline-variant font-label text-label-sm uppercase tracking-wider text-on-surface hover:border-primary"
                >
                  Download CSV
                </button>
              </div>
              <div className="border border-outline-variant overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-outline-variant bg-surface-container-low font-label text-label-sm uppercase tracking-wider text-on-surface-variant">
                      <th className="py-3 px-4">Email Address</th>
                      <th className="py-3 px-4">Subscribed</th>
                      <th className="py-3 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant/60 font-body text-body-md">
                    {subscribers.map((sub) => (
                      <tr key={sub.id}>
                        <td className="py-3 px-4">{sub.email}</td>
                        <td className="py-3 px-4 text-body-sm text-on-surface-variant tabular-nums">
                          {new Date(sub.createdAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </td>
                        <td className="py-3 px-4 text-right">
                          {confirmDeleteSubscriberId === sub.id ? (
                            <div className="inline-flex items-center gap-3">
                              <button
                                type="button"
                                onClick={() => handleDeleteSubscriber(sub.id)}
                                className="font-label text-label-sm uppercase tracking-wider text-error font-medium underline underline-offset-4"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteSubscriberId(null)}
                                className="font-label text-label-sm uppercase tracking-wider text-on-surface-variant underline underline-offset-4"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteSubscriberId(sub.id)}
                              className="font-label text-label-sm uppercase tracking-wider text-error underline underline-offset-4"
                            >
                              Remove
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add / Edit Product Modal */}
      {productModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary/60"
          role="dialog"
          aria-modal="true"
          aria-label={editingProductId ? 'Edit Piece' : 'Add New Piece'}
          onClick={() => setProductModalOpen(false)}
        >
          <div
            className="w-full max-w-xl max-h-[90vh] overflow-y-auto bg-surface border border-outline-variant p-6 sm:p-8 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-outline-variant mb-6">
              <h2 className="font-headline text-headline-md text-on-surface">
                {editingProductId ? 'Edit Atelier Piece' : 'Add New Piece'}
              </h2>
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                aria-label="Close modal"
                className="w-9 h-9 inline-flex items-center justify-center text-on-surface hover:text-secondary"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="flex flex-col gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-sm uppercase tracking-wider">
                    Name
                  </span>
                  <input
                    type="text"
                    required
                    value={productForm.name}
                    onChange={(e) =>
                      setProductForm({ ...productForm, name: e.target.value })
                    }
                    className="bg-surface-container-lowest border border-outline-variant rounded-sm px-3 py-2 font-body text-body-md focus:border-primary focus:outline-none"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-sm uppercase tracking-wider">
                    Color / Subtitle
                  </span>
                  <input
                    type="text"
                    required
                    value={productForm.subtitle}
                    onChange={(e) =>
                      setProductForm({ ...productForm, subtitle: e.target.value })
                    }
                    className="bg-surface-container-lowest border border-outline-variant rounded-sm px-3 py-2 font-body text-body-md focus:border-primary focus:outline-none"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-sm uppercase tracking-wider">
                    Department
                  </span>
                  <select
                    value={productForm.department}
                    onChange={(e) =>
                      setProductForm({
                        ...productForm,
                        department: e.target.value as Department,
                      })
                    }
                    className="bg-surface-container-lowest border border-outline-variant rounded-sm px-3 py-2 font-body text-body-md focus:border-primary focus:outline-none"
                  >
                    <option value="women">Women</option>
                    <option value="men">Men</option>
                  </select>
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-sm uppercase tracking-wider">
                    Category
                  </span>
                  <select
                    value={productForm.category}
                    onChange={(e) =>
                      setProductForm({
                        ...productForm,
                        category: e.target.value as ProductCategory,
                      })
                    }
                    className="bg-surface-container-lowest border border-outline-variant rounded-sm px-3 py-2 font-body text-body-md focus:border-primary focus:outline-none"
                  >
                    <option value="outerwear">Outerwear</option>
                    <option value="tailoring">Tailoring</option>
                    <option value="knitwear">Knitwear</option>
                    <option value="dresses">Dresses &amp; Silk</option>
                    <option value="accessories">Leather Goods</option>
                  </select>
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-sm uppercase tracking-wider">
                    Price ($)
                  </span>
                  <input
                    type="number"
                    min="1"
                    step="0.01"
                    required
                    value={productForm.price}
                    onChange={(e) =>
                      setProductForm({ ...productForm, price: e.target.value })
                    }
                    className="bg-surface-container-lowest border border-outline-variant rounded-sm px-3 py-2 font-body text-body-md tabular-nums focus:border-primary focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-sm uppercase tracking-wider">
                    Stock
                  </span>
                  <input
                    type="number"
                    min="0"
                    required
                    value={productForm.stock}
                    onChange={(e) =>
                      setProductForm({ ...productForm, stock: e.target.value })
                    }
                    className="bg-surface-container-lowest border border-outline-variant rounded-sm px-3 py-2 font-body text-body-md tabular-nums focus:border-primary focus:outline-none"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm uppercase tracking-wider">
                  Editorial Image Path or URL
                </span>
                <input
                  type="text"
                  required
                  placeholder="/src/assets/images/... or https://..."
                  value={productForm.image}
                  onChange={(e) =>
                    setProductForm({ ...productForm, image: e.target.value })
                  }
                  className="bg-surface-container-lowest border border-outline-variant rounded-sm px-3 py-2 font-body text-body-md focus:border-primary focus:outline-none"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-sm uppercase tracking-wider">
                    Collection Kicker
                  </span>
                  <input
                    type="text"
                    value={productForm.collectionKicker}
                    onChange={(e) =>
                      setProductForm({ ...productForm, collectionKicker: e.target.value })
                    }
                    className="bg-surface-container-lowest border border-outline-variant rounded-sm px-3 py-2 font-body text-body-md focus:border-primary focus:outline-none"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-sm uppercase tracking-wider">
                    Origin
                  </span>
                  <input
                    type="text"
                    value={productForm.origin}
                    onChange={(e) =>
                      setProductForm({ ...productForm, origin: e.target.value })
                    }
                    className="bg-surface-container-lowest border border-outline-variant rounded-sm px-3 py-2 font-body text-body-md focus:border-primary focus:outline-none"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm uppercase tracking-wider">
                  Composition &amp; Care
                </span>
                <input
                  type="text"
                  value={productForm.composition}
                  onChange={(e) =>
                    setProductForm({ ...productForm, composition: e.target.value })
                  }
                  className="bg-surface-container-lowest border border-outline-variant rounded-sm px-3 py-2 font-body text-body-md focus:border-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm uppercase tracking-wider">
                  Description
                </span>
                <textarea
                  rows={3}
                  required
                  value={productForm.description}
                  onChange={(e) =>
                    setProductForm({ ...productForm, description: e.target.value })
                  }
                  className="bg-surface-container-lowest border border-outline-variant rounded-sm px-3 py-2 font-body text-body-md focus:border-primary focus:outline-none"
                />
              </label>

              <label className="inline-flex items-center gap-2.5 font-body text-body-md">
                <input
                  type="checkbox"
                  checked={productForm.isNewArrival}
                  onChange={(e) =>
                    setProductForm({ ...productForm, isNewArrival: e.target.checked })
                  }
                  className="accent-primary"
                />
                <span>Feature in New Arrivals</span>
              </label>

              {modalError && (
                <div
                  role="alert"
                  className="p-3 bg-error-container text-on-error-container font-body text-body-sm border border-error/20"
                >
                  {modalError}
                </div>
              )}

              <div className="flex justify-end gap-3 pt-4 border-t border-outline-variant">
                <button
                  type="button"
                  onClick={() => setProductModalOpen(false)}
                  className="px-5 py-2.5 border border-outline-variant font-label text-label-sm uppercase tracking-wider"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingProduct}
                  className="px-6 py-2.5 bg-primary text-on-primary font-label text-label-sm uppercase tracking-widest hover:bg-primary-container disabled:opacity-60"
                >
                  {savingProduct ? 'Saving...' : 'Save Piece'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
