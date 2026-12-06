import { FormEvent, type MouseEvent, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { formatCurrency } from '../data/catalog';
import { api, setApiAuthToken } from '../lib/api';
import type { OrderRecord, PageRoute } from '../types/store';
import { EditorialImage } from '../components/EditorialImage';

interface AccountPageProps {
  onNavigate: (route: PageRoute) => void;
  onOpenAuth: () => void;
}

const STATUS_LABELS: Record<string, string> = {
  confirmed: 'Order Confirmed',
  preparing: 'Preparing Shipment',
  shipped: 'In Transit',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

function handleAnchorClick(e: MouseEvent<HTMLAnchorElement>, action: () => void) {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
    return;
  }
  e.preventDefault();
  action();
}

export function AccountPage({ onNavigate, onOpenAuth }: AccountPageProps) {
  const { user, orders, authReady, isAuthenticated, isAdmin, logout } = useAuth();
  const [lookupOrderNumber, setLookupOrderNumber] = useState('');
  const [lookupEmail, setLookupEmail] = useState('');
  const [lookupResult, setLookupResult] = useState<OrderRecord | null>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [lookupLoading, setLookupLoading] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwSaving, setPwSaving] = useState(false);
  const [pwError, setPwError] = useState<string | null>(null);
  const [pwSuccess, setPwSuccess] = useState<string | null>(null);

  const handleLookup = async (e: FormEvent) => {
    e.preventDefault();
    setLookupError(null);
    setLookupLoading(true);
    try {
      const res = await api.lookupOrder(lookupOrderNumber, lookupEmail);
      setLookupResult(res.order);
    } catch (err) {
      setLookupResult(null);
      setLookupError(err instanceof Error ? err.message : 'Order not found.');
    } finally {
      setLookupLoading(false);
    }
  };

  const handlePasswordChange = async (e: FormEvent) => {
    e.preventDefault();
    setPwError(null);
    setPwSuccess(null);
    if (newPassword.length < 8) {
      setPwError('New password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwError('New passwords do not match.');
      return;
    }
    setPwSaving(true);
    try {
      const res = await api.changePassword({ currentPassword, newPassword });
      if (res.token) setApiAuthToken(res.token);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPwSuccess('Your password has been updated.');
    } catch (err) {
      setPwError(err instanceof Error ? err.message : 'Unable to update password.');
    } finally {
      setPwSaving(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 md:py-16">
      <div className="border-b border-outline-variant pb-6 mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-label text-label-sm uppercase tracking-widest text-secondary mb-2">
            Client Services
          </p>
          <h1 className="font-display text-display-md-mobile md:text-display-md text-on-surface">
            {isAuthenticated && user ? `Welcome, ${user.name}` : 'Account & Order Lookup'}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {isAdmin && (
            <a
              href="#admin"
              onClick={(e) => handleAnchorClick(e, () => onNavigate('admin'))}
              className="px-5 py-2.5 bg-primary text-on-primary rounded-sm font-label text-label-sm uppercase tracking-widest hover:bg-primary-container transition-colors whitespace-nowrap"
            >
              Open Admin Dashboard
            </a>
          )}
          {isAuthenticated ? (
            <button
              type="button"
              onClick={() => {
                logout();
                onNavigate('home');
              }}
              className="px-5 py-2.5 border border-outline-variant text-on-surface rounded-sm font-label text-label-sm uppercase tracking-widest hover:border-primary transition-colors whitespace-nowrap"
            >
              Sign Out
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="px-6 py-2.5 bg-primary text-on-primary rounded-sm font-label text-label-sm uppercase tracking-widest hover:bg-primary-container transition-colors whitespace-nowrap"
            >
              Sign In / Register
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Left: Client Order History or Sign-In Prompt */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <h2 className="font-headline text-headline-md text-on-surface">
            Your Order History
          </h2>

          {!authReady ? (
            <div className="bg-surface-container-low border border-outline-variant/60 p-8">
              <p className="font-body text-body-md text-on-surface-variant">
                Restoring your client session...
              </p>
            </div>
          ) : !isAuthenticated ? (
            <div className="bg-surface-container-low border border-outline-variant/60 p-8">
              <p className="font-body text-body-lg text-on-surface-variant mb-6">
                Sign in to view orders placed under your account, manage your saved wishlist across sessions, and streamline checkout.
              </p>
              <button
                type="button"
                onClick={onOpenAuth}
                className="bg-primary text-on-primary px-7 py-3 rounded-sm font-label text-label-md uppercase tracking-widest hover:bg-primary-container transition-colors"
              >
                Sign In to Your Account
              </button>
            </div>
          ) : orders.length === 0 ? (
            <div className="bg-surface-container-low border border-outline-variant/60 p-8">
              <p className="font-body text-body-md text-on-surface-variant mb-5">
                You have not placed any orders yet under <span className="text-on-surface">{user?.email}</span>.
              </p>
              <a
                href="#women"
                onClick={(e) => handleAnchorClick(e, () => onNavigate('women'))}
                className="inline-block bg-primary text-on-primary px-6 py-3 rounded-sm font-label text-label-sm uppercase tracking-widest hover:bg-primary-container transition-colors"
              >
                Explore Collections
              </a>
            </div>
          ) : (
            <div className="flex flex-col gap-6">
              {orders.map((order) => (
                <article
                  key={order.id}
                  className="bg-surface-container-low border border-outline-variant/60 p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-outline-variant mb-4">
                    <div>
                      <p className="font-mono text-mono-md text-on-surface">
                        {order.orderNumber}
                      </p>
                      <p className="font-body text-body-sm text-on-surface-variant">
                        Placed {new Date(order.createdAt).toLocaleDateString('en-US', {
                          month: 'long',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-label text-label-sm uppercase tracking-wider text-secondary">
                        {STATUS_LABELS[order.status] || order.status}
                      </p>
                      <p className="font-title text-title-md text-on-surface tabular-nums">
                        {formatCurrency(order.total)}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col gap-3">
                    {order.items.map((item, idx) => (
                      <div key={`${order.id}-${idx}`} className="flex items-center gap-4">
                        <div className="w-12 h-16 bg-surface-container shrink-0 overflow-hidden">
                          <EditorialImage
                            src={item.image}
                            alt={item.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0 flex justify-between gap-3 sm:gap-4">
                          <div className="min-w-0">
                            <p className="font-title text-title-md text-on-surface truncate">
                              {item.name}
                            </p>
                            <p className="font-body text-body-sm text-on-surface-variant">
                              {item.color} · Size {item.size} · Qty {item.quantity}
                            </p>
                          </div>
                          <span className="font-body text-body-md text-on-surface tabular-nums shrink-0">
                            {formatCurrency(item.price * item.quantity)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          )}

          {authReady && isAuthenticated && user && user.id !== 'env-admin' && (
            <section className="mt-4 bg-surface-container-low border border-outline-variant/60 p-6 sm:p-8">
              <p className="font-label text-label-sm uppercase tracking-widest text-secondary mb-1">
                Account Security
              </p>
              <h2 className="font-headline text-headline-sm text-on-surface mb-4">
                Update Password
              </h2>
              <form onSubmit={handlePasswordChange} className="flex flex-col gap-4 max-w-md">
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-sm uppercase tracking-wider text-on-surface">
                    Current Password
                  </span>
                  <input
                    type="password"
                    required
                    autoComplete="current-password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="w-full bg-surface-container-lowest border border-outline-variant rounded-sm px-4 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-sm uppercase tracking-wider text-on-surface">
                    New Password (Min 8 characters)
                  </span>
                  <input
                    type="password"
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full bg-surface-container-lowest border border-outline-variant rounded-sm px-4 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-sm uppercase tracking-wider text-on-surface">
                    Confirm New Password
                  </span>
                  <input
                    type="password"
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full bg-surface-container-lowest border border-outline-variant rounded-sm px-4 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
                  />
                </label>

                {pwError && (
                  <p role="alert" className="font-body text-body-sm text-error">
                    {pwError}
                  </p>
                )}
                {pwSuccess && (
                  <p role="status" className="font-body text-body-sm text-success">
                    {pwSuccess}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={pwSaving}
                  className="self-start bg-primary text-on-primary px-6 py-2.5 rounded-sm font-label text-label-sm uppercase tracking-widest hover:bg-primary-container transition-colors disabled:opacity-60"
                >
                  {pwSaving ? 'Updating...' : 'Save New Password'}
                </button>
              </form>
            </section>
          )}
        </div>

        {/* Right: Guest Order Tracking Lookup */}
        <aside className="lg:col-span-5 bg-surface-container-low border border-outline-variant/60 p-6 sm:p-8">
          <p className="font-label text-label-sm uppercase tracking-widest text-secondary mb-2">
            Order Tracking
          </p>
          <h2 className="font-headline text-headline-md text-on-surface mb-4">
            Check Order Status
          </h2>
          <p className="font-body text-body-md text-on-surface-variant mb-6">
            Enter your StyleNest order number and email address to inspect shipment progress.
          </p>

          <form onSubmit={handleLookup} className="flex flex-col gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm uppercase tracking-wider text-on-surface">
                Order Number
              </span>
              <input
                type="text"
                required
                value={lookupOrderNumber}
                onChange={(e) => setLookupOrderNumber(e.target.value)}
                placeholder="#SN-2026-8492"
                className="w-full bg-surface-container-lowest border border-outline-variant rounded-sm px-4 py-2.5 font-mono text-mono-md text-on-surface focus:border-primary focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm uppercase tracking-wider text-on-surface">
                Order Email
              </span>
              <input
                type="email"
                required
                autoComplete="email"
                value={lookupEmail}
                onChange={(e) => setLookupEmail(e.target.value)}
                placeholder="name@domain.com"
                className="w-full bg-surface-container-lowest border border-outline-variant rounded-sm px-4 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
              />
            </label>

            <button
              type="submit"
              disabled={lookupLoading}
              className="w-full bg-primary text-on-primary py-3 rounded-sm font-label text-label-md uppercase tracking-widest hover:bg-primary-container transition-colors disabled:opacity-60"
            >
              {lookupLoading ? 'Checking...' : 'Track Order'}
            </button>
          </form>

          {lookupError && (
            <div
              role="alert"
              className="mt-5 p-3 bg-error-container text-on-error-container font-body text-body-sm"
            >
              {lookupError}
            </div>
          )}

          {lookupResult && (
            <div className="mt-6 pt-5 border-t border-outline-variant">
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-mono-md text-on-surface">
                  {lookupResult.orderNumber}
                </span>
                <span className="font-label text-label-sm uppercase tracking-wider text-success">
                  {STATUS_LABELS[lookupResult.status] || lookupResult.status}
                </span>
              </div>
              <p className="font-body text-body-sm text-on-surface-variant mb-2">
                {lookupResult.customerName} · {lookupResult.shippingAddress.city},{' '}
                {lookupResult.shippingAddress.state}
              </p>
              <p className="font-body text-body-sm text-on-surface-variant mb-3">
                Estimated Delivery: {lookupResult.estimatedDelivery}
              </p>
              <p className="font-title text-title-md text-on-surface tabular-nums">
                Total: {formatCurrency(lookupResult.total)}
              </p>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
