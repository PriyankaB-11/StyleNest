import { FormEvent, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { formatCurrency } from '../data/catalog';
import { api } from '../lib/api';
import { CartItem, OrderReceipt, PageRoute, ShippingAddress } from '../types/store';
import { EditorialImage } from '../components/EditorialImage';

interface CheckoutPageProps {
  items: CartItem[];
  onNavigate: (route: PageRoute) => void;
  onOpenAuth: () => void;
  onCompleteOrder: (receipt: OrderReceipt) => void;
}

function isValidLuhn(digits: string): boolean {
  if (digits.length < 13 || digits.length > 19 || !/^\d+$/.test(digits)) return false;
  let sum = 0;
  let shouldDouble = false;
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let d = Number(digits[i]);
    if (shouldDouble) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
}

function isValidExpiry(raw: string): boolean {
  const digits = raw.replace(/\D/g, '');
  if (digits.length !== 4) return false;
  const month = Number(digits.slice(0, 2));
  const year = 2000 + Number(digits.slice(2, 4));
  if (month < 1 || month > 12) return false;
  const now = new Date();
  const expEnd = new Date(year, month, 0, 23, 59, 59);
  return expEnd >= now;
}

function formatCardInput(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 19);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

function formatExpiryInput(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)} / ${digits.slice(2)}`;
}

export function CheckoutPage({
  items,
  onNavigate,
  onOpenAuth,
  onCompleteOrder,
}: CheckoutPageProps) {
  const { user, isAuthenticated, authReady, login, register, refreshProfile } = useAuth();

  const [authTab, setAuthTab] = useState<'register' | 'login' | 'forgot'>('register');
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [showAuthPassword, setShowAuthPassword] = useState(false);
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  const [form, setForm] = useState<ShippingAddress>({
    email: user?.email || '',
    firstName: user?.name ? user.name.split(' ')[0] || '' : '',
    lastName: user?.name ? user.name.split(' ').slice(1).join(' ') || '' : '',
    street: '',
    city: '',
    state: '',
    postalCode: '',
  });
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      const parts = user.name.trim().split(/\s+/);
      setForm((prev) => ({
        ...prev,
        email: user.email || prev.email,
        firstName: parts[0] || prev.firstName,
        lastName: parts.slice(1).join(' ') || prev.lastName,
      }));
    }
  }, [user]);

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shippingFee = subtotal >= 250 || subtotal === 0 ? 0 : 25;
  const total = subtotal + shippingFee;
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (authSubmitting) return;
    setAuthError(null);
    setAuthNotice(null);
    setAuthSubmitting(true);
    try {
      if (authTab === 'forgot') {
        const res = await api.forgotPassword(authEmail.trim());
        setAuthNotice(res.message);
      } else if (authTab === 'register') {
        await register(authName.trim(), authEmail.trim(), authPassword);
        setAuthPassword('');
        setShowAuthPassword(false);
      } else {
        await login(authEmail.trim(), authPassword);
        setAuthPassword('');
        setShowAuthPassword(false);
      }
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Unable to verify your account.',
      );
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      setSubmitError('Please create an account or sign in before placing an order.');
      return;
    }
    if (items.length === 0 || submitting) return;

    const trimmedShipping: ShippingAddress = {
      email: form.email.trim(),
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      street: form.street.trim(),
      city: form.city.trim(),
      state: form.state.trim(),
      postalCode: form.postalCode.trim(),
    };

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedShipping.email) ||
      trimmedShipping.firstName.length < 1 ||
      trimmedShipping.lastName.length < 1 ||
      trimmedShipping.street.length < 3 ||
      trimmedShipping.city.length < 2 ||
      trimmedShipping.state.length < 2 ||
      trimmedShipping.postalCode.length < 3
    ) {
      setSubmitError('Please enter a complete and valid email and shipping address.');
      return;
    }

    const cardDigits = cardNumber.replace(/\D/g, '');
    if (!isValidLuhn(cardDigits)) {
      setSubmitError('Please enter a valid 13–19 digit payment card number.');
      return;
    }
    if (!isValidExpiry(expiry)) {
      setSubmitError('Please enter a valid, unexpired card expiration date (MM / YY).');
      return;
    }
    if (!/^\d{3,4}$/.test(cvc.trim())) {
      setSubmitError('Please enter a valid 3- or 4-digit security code.');
      return;
    }

    setSubmitError(null);
    setSubmitting(true);
    try {
      const { order } = await api.placeOrder({
        shipping: trimmedShipping,
        items: items.map((item) => ({
          productId: item.productId,
          color: item.color,
          size: item.size,
          quantity: item.quantity,
        })),
      });

      setCardNumber('');
      setExpiry('');
      setCvc('');
      await refreshProfile().catch(() => {});

      const dateLabel = new Date(order.createdAt).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      });

      const receipt: OrderReceipt = {
        id: order.id,
        orderNumber: order.orderNumber,
        dateLabel,
        estimatedDelivery: order.estimatedDelivery,
        status: order.status,
        shipping: order.shippingAddress,
        items: order.items,
        subtotal: order.subtotal,
        shippingFee: order.shippingFee,
        total: order.total,
        createdAt: order.createdAt,
      };
      onCompleteOrder(receipt);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Unable to process your order.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-16 text-center">
        <h1 className="font-display text-display-md-mobile md:text-display-md text-on-surface mb-4">
          Your Shopping Bag is Empty
        </h1>
        <p className="font-body text-body-lg text-on-surface-variant mb-8">
          Add pieces to your bag before proceeding to checkout.
        </p>
        <a
          href="#women"
          onClick={(e) => {
            if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
              e.preventDefault();
              onNavigate('women');
            }
          }}
          className="inline-flex items-center justify-center bg-primary text-on-primary px-8 py-3.5 rounded-sm font-label text-label-md uppercase tracking-widest hover:bg-primary-container transition-colors"
        >
          Explore Collection
        </a>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-10 md:py-16">
      <div className="lg:hidden mb-6 bg-surface-container-low border border-outline-variant/60 px-4 py-3.5 flex items-center justify-between gap-4">
        <span className="font-label text-label-sm uppercase tracking-wider text-on-surface-variant tabular-nums">
          Order Summary · {totalCount} {totalCount === 1 ? 'Piece' : 'Pieces'}
        </span>
        <span className="font-headline text-headline-sm text-on-surface tabular-nums">
          {formatCurrency(total)}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
        {!authReady ? (
          <section className="lg:col-span-7 py-10 text-center sm:text-left">
            <p className="font-label text-label-sm uppercase tracking-widest text-secondary mb-2">
              Checkout
            </p>
            <p className="font-body text-body-lg text-on-surface-variant">
              Verifying your session...
            </p>
          </section>
        ) : !isAuthenticated ? (
          <section className="lg:col-span-7 flex flex-col gap-6 sm:gap-8">
            <div>
              <p className="font-label text-label-sm uppercase tracking-widest text-secondary mb-2">
                Step 1 of 2 · Account Required
              </p>
              <h1 className="font-display text-display-md-mobile md:text-display-md text-on-surface mb-3">
                Sign Up to Place Your Order
              </h1>
              <p className="font-body text-body-lg text-on-surface-variant text-pretty">
                Create a StyleNest account or sign in to unlock shipping details, payment, and live atelier order tracking.
              </p>
            </div>

            <div className="bg-surface-container-low border border-outline-variant/80 p-5 sm:p-8 flex flex-col gap-6">
              <div className="flex border-b border-outline-variant gap-6">
                <button
                  type="button"
                  onClick={() => {
                    setAuthTab('register');
                    setAuthError(null);
                    setAuthNotice(null);
                  }}
                  className={`pb-3 font-label text-label-md uppercase tracking-widest border-b-2 transition-colors ${
                    authTab === 'register'
                      ? 'border-primary text-on-surface'
                      : 'border-transparent text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  Create Account
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthTab('login');
                    setAuthError(null);
                    setAuthNotice(null);
                  }}
                  className={`pb-3 font-label text-label-md uppercase tracking-widest border-b-2 transition-colors ${
                    authTab === 'login' || authTab === 'forgot'
                      ? 'border-primary text-on-surface'
                      : 'border-transparent text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  Sign In
                </button>
              </div>

              <form onSubmit={handleAuthSubmit} className="flex flex-col gap-4">
                {authTab === 'register' && (
                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-md text-on-surface uppercase">
                      Full Name
                    </span>
                    <input
                      type="text"
                      required
                      minLength={2}
                      autoComplete="name"
                      placeholder="Claire Dubois"
                      value={authName}
                      onChange={(e) => setAuthName(e.target.value)}
                      className="w-full bg-surface-container-lowest border border-outline-variant rounded-sm px-4 py-3 font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
                    />
                  </label>
                )}

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-on-surface uppercase">
                    Email Address
                  </span>
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="name@domain.com"
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    className="w-full bg-surface-container-lowest border border-outline-variant rounded-sm px-4 py-3 font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
                  />
                </label>

                {authTab !== 'forgot' && (
                  <label className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-label text-label-md text-on-surface uppercase">
                        Password {authTab === 'register' ? '(Min 8 characters)' : ''}
                      </span>
                      {authTab === 'login' && (
                        <button
                          type="button"
                          onClick={() => {
                            setAuthTab('forgot');
                            setAuthError(null);
                            setAuthNotice(null);
                          }}
                          className="font-body text-body-sm text-on-surface-variant underline underline-offset-4 hover:text-on-surface"
                        >
                          Forgot password?
                        </button>
                      )}
                    </div>
                    <div className="relative flex items-center">
                      <input
                        type={showAuthPassword ? 'text' : 'password'}
                        required
                        autoComplete={authTab === 'register' ? 'new-password' : 'current-password'}
                        minLength={8}
                        placeholder="••••••••"
                        value={authPassword}
                        onChange={(e) => setAuthPassword(e.target.value)}
                        className="w-full bg-surface-container-lowest border border-outline-variant rounded-sm pl-4 pr-12 py-3 font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowAuthPassword((prev) => !prev)}
                        aria-label={showAuthPassword ? 'Hide password' : 'Show password'}
                        aria-pressed={showAuthPassword}
                        className="absolute right-2 w-10 h-10 inline-flex items-center justify-center text-on-surface-variant hover:text-on-surface"
                      >
                        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                          {showAuthPassword ? 'visibility_off' : 'visibility'}
                        </span>
                      </button>
                    </div>
                  </label>
                )}

                {authError && (
                  <div
                    role="alert"
                    className="p-3.5 bg-error-container text-on-error-container font-body text-body-sm border border-error/20"
                  >
                    {authError}
                  </div>
                )}

                {authNotice && (
                  <div
                    role="status"
                    className="p-3.5 bg-surface-container text-on-surface font-body text-body-sm border border-outline-variant"
                  >
                    {authNotice}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={authSubmitting}
                  className="mt-2 w-full bg-primary text-on-primary px-7 py-4 rounded-sm font-label text-label-md uppercase tracking-widest hover:bg-primary-container transition-colors duration-150 disabled:opacity-60"
                >
                  {authSubmitting
                    ? 'Verifying Account...'
                    : authTab === 'register'
                      ? 'Create Account & Continue to Shipping'
                      : authTab === 'login'
                        ? 'Sign In & Continue to Shipping'
                        : 'Send Reset Instructions'}
                </button>

                {authTab === 'forgot' && (
                  <button
                    type="button"
                    onClick={() => {
                      setAuthTab('login');
                      setAuthError(null);
                      setAuthNotice(null);
                    }}
                    className="font-label text-label-sm uppercase tracking-wider text-on-surface-variant underline underline-offset-4 hover:text-on-surface"
                  >
                    Back to Sign In
                  </button>
                )}
              </form>

              <div className="pt-2 border-t border-outline-variant/60 flex items-center justify-between gap-4 text-body-sm font-body text-on-surface-variant">
                <span>Need the full account modal?</span>
                <button
                  type="button"
                  onClick={onOpenAuth}
                  className="font-label text-label-sm uppercase tracking-wider text-on-surface underline underline-offset-4 hover:text-secondary"
                >
                  Open Sign In Window
                </button>
              </div>
            </div>
          </section>
        ) : (
        <form onSubmit={handleSubmit} className="lg:col-span-7 flex flex-col gap-10">
          <div>
            <p className="font-label text-label-sm uppercase tracking-widest text-secondary mb-2">
              Step 2 of 2
            </p>
            <h1 className="font-display text-display-md-mobile md:text-display-md text-on-surface">
              Shipping &amp; Payment
            </h1>
          </div>

          {/* Contact Information */}
          <section className="flex flex-col gap-4 border-t border-outline-variant pt-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-headline text-headline-sm text-on-surface">
                Contact Information
              </h2>
              {user && (
                <span className="font-body text-body-sm text-on-surface-variant">
                  Signed in as <span className="text-on-surface">{user.email}</span>
                </span>
              )}
            </div>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface uppercase">
                Email Address
              </span>
              <input
                type="email"
                required
                autoComplete="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full bg-surface-container-lowest border border-outline-variant rounded-sm px-4 py-3 font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
              />
            </label>
          </section>

          {/* Shipping Address */}
          <section className="flex flex-col gap-4 border-t border-outline-variant pt-6">
            <h2 className="font-headline text-headline-sm text-on-surface">
              Shipping Address
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface uppercase">
                  First Name
                </span>
                <input
                  type="text"
                  required
                  autoComplete="given-name"
                  value={form.firstName}
                  onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                  className="w-full bg-surface-container-lowest border border-outline-variant rounded-sm px-4 py-3 font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface uppercase">
                  Last Name
                </span>
                <input
                  type="text"
                  required
                  autoComplete="family-name"
                  value={form.lastName}
                  onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                  className="w-full bg-surface-container-lowest border border-outline-variant rounded-sm px-4 py-3 font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
                />
              </label>
            </div>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface uppercase">
                Street Address
              </span>
              <input
                type="text"
                required
                minLength={3}
                autoComplete="street-address"
                placeholder="418 Broome Street, Apt 4B"
                value={form.street}
                onChange={(e) => setForm({ ...form, street: e.target.value })}
                className="w-full bg-surface-container-lowest border border-outline-variant rounded-sm px-4 py-3 font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
              />
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface uppercase">
                  City
                </span>
                <input
                  type="text"
                  required
                  minLength={2}
                  autoComplete="address-level2"
                  placeholder="New York"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="w-full bg-surface-container-lowest border border-outline-variant rounded-sm px-4 py-3 font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface uppercase">
                  State
                </span>
                <input
                  type="text"
                  required
                  minLength={2}
                  autoComplete="address-level1"
                  placeholder="NY"
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                  className="w-full bg-surface-container-lowest border border-outline-variant rounded-sm px-4 py-3 font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface uppercase">
                  Postal Code
                </span>
                <input
                  type="text"
                  required
                  minLength={3}
                  autoComplete="postal-code"
                  placeholder="10013"
                  value={form.postalCode}
                  onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
                  className="w-full bg-surface-container-lowest border border-outline-variant rounded-sm px-4 py-3 font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
                />
              </label>
            </div>
          </section>

          {/* Payment Details */}
          <section className="flex flex-col gap-4 border-t border-outline-variant pt-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-headline text-headline-sm text-on-surface">
                Payment Method
              </h2>
              <span className="font-body text-body-sm text-on-surface-variant">
                Encrypted verification · No card data stored
              </span>
            </div>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface uppercase">
                Card Number
              </span>
              <input
                type="text"
                inputMode="numeric"
                autoComplete="cc-number"
                required
                placeholder="4242 4242 4242 4242"
                value={cardNumber}
                onChange={(e) => setCardNumber(formatCardInput(e.target.value))}
                className="w-full bg-surface-container-lowest border border-outline-variant rounded-sm px-4 py-3 font-mono text-mono-md text-on-surface focus:border-primary focus:outline-none"
              />
            </label>
            <div className="grid grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface uppercase">
                  Expiration
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="cc-exp"
                  required
                  placeholder="MM / YY"
                  value={expiry}
                  onChange={(e) => setExpiry(formatExpiryInput(e.target.value))}
                  className="w-full bg-surface-container-lowest border border-outline-variant rounded-sm px-4 py-3 font-mono text-mono-md text-on-surface focus:border-primary focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface uppercase">
                  Security Code
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="cc-csc"
                  required
                  maxLength={4}
                  placeholder="CVC"
                  value={cvc}
                  onChange={(e) => setCvc(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  className="w-full bg-surface-container-lowest border border-outline-variant rounded-sm px-4 py-3 font-mono text-mono-md text-on-surface focus:border-primary focus:outline-none"
                />
              </label>
            </div>
          </section>

          {submitError && (
            <div
              role="alert"
              className="p-4 bg-error-container text-on-error-container font-body text-body-sm border border-error/20"
            >
              {submitError}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-primary text-on-primary px-7 py-4 rounded-sm font-label text-label-md uppercase tracking-widest hover:bg-primary-container transition-colors duration-150 disabled:opacity-60"
          >
            {submitting
              ? 'Confirming Atelier Order...'
              : `Complete Order — ${formatCurrency(total)}`}
          </button>
        </form>
        )}

        {/* Order Summary Sidebar */}
        <aside className="lg:col-span-5 bg-surface-container-low p-6 sm:p-8 border border-outline-variant/60">
          <h2 className="font-headline text-headline-md text-on-surface mb-6 pb-4 border-b border-outline-variant tabular-nums">
            In Your Bag ({totalCount})
          </h2>

          <div className="flex flex-col gap-5 pb-6 border-b border-outline-variant">
            {items.map((item) => (
              <div key={`${item.productId}-${item.color}-${item.size}`} className="flex gap-4">
                <div className="w-16 h-20 bg-surface-container shrink-0 overflow-hidden">
                  <EditorialImage
                    src={item.image}
                    alt={item.name}
                    fallbackLabel={item.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 flex justify-between gap-2">
                  <div>
                    <p className="font-title text-title-md text-on-surface">{item.name}</p>
                    <p className="font-body text-body-sm text-on-surface-variant">
                      {item.color} · {item.size} · Qty {item.quantity}
                    </p>
                  </div>
                  <p className="font-body text-body-md text-on-surface tabular-nums">
                    {formatCurrency(item.price * item.quantity)}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-3 py-5 font-body text-body-md border-b border-outline-variant">
            <div className="flex justify-between">
              <span className="text-on-surface-variant">Subtotal</span>
              <span className="text-on-surface tabular-nums">{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-on-surface-variant">Express Courier</span>
              {shippingFee === 0 ? (
                <span className="text-success font-medium">Complimentary</span>
              ) : (
                <span className="text-on-surface tabular-nums">
                  {formatCurrency(shippingFee)}
                </span>
              )}
            </div>
            <div className="flex justify-between">
              <span className="text-on-surface-variant">Taxes</span>
              <span className="text-on-surface tabular-nums">$0.00</span>
            </div>
          </div>

          <div className="pt-5 flex justify-between items-baseline">
            <span className="font-title text-title-md text-on-surface">Total</span>
            <span className="font-headline text-headline-md text-on-surface tabular-nums">
              {formatCurrency(total)}
            </span>
          </div>
        </aside>
      </div>
    </div>
  );
}
