import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express, { type Request, type Response } from 'express';
import {
  clearSessionCookie,
  constantTimeEqual,
  hasSessionCookie,
  hasValidCookieCsrf,
  hashPassword,
  optionalAuth,
  requireAdmin,
  requireAuth,
  setSessionCookie,
  signAuthToken,
  toPublicUser,
  verifyPassword,
  type AuthenticatedRequest,
} from './src/server/auth.ts';
import { OrderDatabaseError, StoreDatabase } from './src/server/db.ts';
import type {
  Department,
  OrderItemRecord,
  OrderStatus,
  ProductCategory,
  ServerProduct,
  ShippingAddress,
} from './src/server/types.ts';

dotenv.config();

const db = new StoreDatabase();
const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(express.json({ limit: '1mb' }));

app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  const isDev = process.env.NODE_ENV !== 'production';
  const scriptSrc = isDev ? "'self' 'unsafe-inline' 'unsafe-eval'" : "'self' 'unsafe-inline'";
  const connectSrc = isDev
    ? "'self' https://*.supabase.co ws: wss:"
    : "'self' https://*.supabase.co";
  const frameAncestors = process.env.VERCEL
    ? "'self'"
    : "'self' https://aistudio.google.com https://*.google.com https://*.usercontent.goog";
  if (process.env.VERCEL) {
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  }
  res.setHeader(
    'Content-Security-Policy',
    `default-src 'self'; script-src ${scriptSrc}; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob: https:; connect-src ${connectSrc}; frame-ancestors ${frameAncestors};`,
  );
  next();
});

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VALID_DEPARTMENTS = new Set<Department>(['men', 'women']);
const VALID_CATEGORIES = new Set<ProductCategory>([
  'outerwear',
  'tailoring',
  'knitwear',
  'dresses',
  'accessories',
]);
const VALID_ORDER_STATUSES = new Set<OrderStatus>([
  'confirmed',
  'preparing',
  'shipped',
  'delivered',
  'cancelled',
]);

function isSafeImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/')) return !trimmed.startsWith('//');
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function slugifyId(name: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  const suffix = crypto.randomBytes(2).toString('hex');
  return `${base || 'piece'}-${suffix}`;
}

// Health check
app.get('/api/health', async (_req: Request, res: Response) => {
  await db.ensureSupabaseReady();
  res.json({
    ok: true,
    storage: db.isSupabaseActive() ? 'supabase' : 'local',
    supabaseAuth: db.isSupabaseAuthActive(),
  });
});

// Public Storefront: List & Filter Products
app.get('/api/products', async (req: Request, res: Response) => {
  try {
    const all = await db.listProducts();
    const department =
      typeof req.query.department === 'string' ? req.query.department.trim() : '';
    const category =
      typeof req.query.category === 'string' ? req.query.category.trim() : '';
    const search =
      typeof req.query.search === 'string'
        ? req.query.search.trim().toLowerCase()
        : '';

    const filtered = all.filter((p) => {
      if (department && p.department !== department) return false;
      if (category && category !== 'all' && p.category !== category) return false;
      if (search) {
        const hay = `${p.name} ${p.subtitle} ${p.categoryLabel} ${p.description} ${p.composition} ${p.collectionKicker}`.toLowerCase();
        if (!hay.includes(search)) return false;
      }
      return true;
    });

    res.json({ products: filtered });
  } catch (err) {
    console.error('GET /api/products error:', err);
    res.status(500).json({ error: 'Unable to fetch products.' });
  }
});

// Public Storefront: Single Product
app.get('/api/products/:id', async (req: Request, res: Response) => {
  try {
    const product = await db.getProductById(req.params.id);
    if (!product) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    res.json({ product });
  } catch (err) {
    console.error('GET /api/products/:id error:', err);
    res.status(500).json({ error: 'Unable to load product.' });
  }
});

// Public Storefront: Newsletter Subscription
app.post('/api/newsletter', async (req: Request, res: Response) => {
  try {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim() : '';
    if (!EMAIL_RE.test(email) || email.length > 200) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }
    const subscriber = await db.addSubscriber(email);
    res.status(201).json({ subscriber });
  } catch (err) {
    console.error('POST /api/newsletter error:', err);
    res.status(500).json({ error: 'Unable to complete subscription.' });
  }
});

// Authenticated Customer: Place Order (Compulsory Sign Up / Sign In + Server-Verified Pricing)
app.post(
  '/api/orders',
  requireAuth,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      if (!req.auth) {
        res.status(401).json({
          error: 'Please create an account or sign in before placing an order.',
        });
        return;
      }
      const shippingRaw = req.body?.shipping as Partial<ShippingAddress> | undefined;
      const itemsRaw = Array.isArray(req.body?.items)
        ? (req.body.items as Array<{
            productId?: string;
            color?: string;
            size?: string;
            quantity?: number;
          }>)
        : [];

      if (
        !shippingRaw ||
        typeof shippingRaw.email !== 'string' ||
        !EMAIL_RE.test(shippingRaw.email.trim()) ||
        typeof shippingRaw.firstName !== 'string' ||
        !shippingRaw.firstName.trim() ||
        typeof shippingRaw.lastName !== 'string' ||
        !shippingRaw.lastName.trim() ||
        typeof shippingRaw.street !== 'string' ||
        shippingRaw.street.trim().length < 3 ||
        typeof shippingRaw.city !== 'string' ||
        shippingRaw.city.trim().length < 2 ||
        typeof shippingRaw.state !== 'string' ||
        !shippingRaw.state.trim() ||
        typeof shippingRaw.postalCode !== 'string' ||
        shippingRaw.postalCode.trim().length < 3
      ) {
        res.status(400).json({ error: 'Please complete all shipping address fields.' });
        return;
      }

      if (itemsRaw.length === 0 || itemsRaw.length > 50) {
        res.status(400).json({ error: 'Your shopping bag must contain at least one item.' });
        return;
      }

      const catalog = await db.listProducts();
      const catalogMap = new Map(catalog.map((p) => [p.id, p]));

      const verifiedItems: OrderItemRecord[] = [];
      const qtyByProductId = new Map<string, number>();
      let subtotal = 0;

      for (const rawItem of itemsRaw) {
        const productId = typeof rawItem.productId === 'string' ? rawItem.productId : '';
        const product = catalogMap.get(productId);
        if (!product) {
          res.status(400).json({ error: 'One or more products in your bag are unavailable.' });
          return;
        }
        const qty = Number(rawItem.quantity);
        if (!Number.isInteger(qty) || qty < 1 || qty > 20) {
          res.status(400).json({ error: 'Invalid item quantity specified.' });
          return;
        }

        const totalRequestedForProduct = (qtyByProductId.get(product.id) ?? 0) + qty;
        if (product.stock <= 0) {
          res.status(400).json({ error: `${product.name} is currently out of stock.` });
          return;
        }
        if (totalRequestedForProduct > product.stock) {
          res.status(400).json({
            error: `Only ${product.stock} remaining in stock for ${product.name}.`,
          });
          return;
        }
        qtyByProductId.set(product.id, totalRequestedForProduct);

        const color =
          typeof rawItem.color === 'string' && rawItem.color.trim()
            ? rawItem.color.trim().slice(0, 60)
            : product.subtitle;
        const size =
          typeof rawItem.size === 'string' && rawItem.size.trim()
            ? rawItem.size.trim().slice(0, 12)
            : product.defaultSize;

        if (Array.isArray(product.sizes) && product.sizes.length > 0) {
          const matchedSize = product.sizes.find(
            (s) => s.label.toUpperCase() === size.toUpperCase(),
          );
          if (matchedSize && !matchedSize.available) {
            res.status(400).json({
              error: `Size ${matchedSize.label} is currently unavailable for ${product.name}.`,
            });
            return;
          }
        }

        verifiedItems.push({
          productId: product.id,
          name: product.name,
          color,
          size,
          price: product.price,
          quantity: qty,
          image: product.image,
        });
        subtotal += product.price * qty;
      }

      const roundedSubtotal = Math.round(subtotal * 100) / 100;
      const shippingFee = roundedSubtotal >= 250 ? 0 : 25;
      const total = Math.round((roundedSubtotal + shippingFee) * 100) / 100;
      const randomNum = 1000 + crypto.randomInt(0, 9000);
      const orderNumber = `#SN-2026-${randomNum}`;

      const shipping: ShippingAddress = {
        email: shippingRaw.email.trim().toLowerCase(),
        firstName: shippingRaw.firstName.trim().slice(0, 80),
        lastName: shippingRaw.lastName.trim().slice(0, 80),
        street: shippingRaw.street.trim().slice(0, 160),
        city: shippingRaw.city.trim().slice(0, 80),
        state: shippingRaw.state.trim().slice(0, 40),
        postalCode: shippingRaw.postalCode.trim().slice(0, 20),
      };

      const order = await db.createOrder(
        {
          orderNumber,
          userId: req.auth?.sub ?? null,
          customerEmail: shipping.email,
          customerName: `${shipping.firstName} ${shipping.lastName}`,
          shippingAddress: shipping,
          items: verifiedItems,
          subtotal: roundedSubtotal,
          shippingFee,
          total,
          status: 'confirmed',
          estimatedDelivery: '3 – 4 Business Days (Express Atelier Courier)',
        },
        { email: req.auth?.email, name: req.auth?.name },
      );

      for (const item of verifiedItems) {
        await db.decrementStock(item.productId, item.quantity).catch((stockErr) => {
          console.warn('Non-fatal stock decrement failure:', stockErr);
        });
      }

      res.status(201).json({ order });
    } catch (err) {
      console.error('POST /api/orders error:', err);
      if (err instanceof OrderDatabaseError) {
        res.status(err.statusCode).json({ error: err.publicMessage });
        return;
      }
      res.status(500).json({ error: 'Unable to process your order.' });
    }
  },
);

// Public / Authenticated: Lookup Order by Order Number + Email
app.get(
  '/api/orders/lookup',
  optionalAuth,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const orderNumber =
        typeof req.query.orderNumber === 'string' ? req.query.orderNumber.trim() : '';
      const email =
        typeof req.query.email === 'string' ? req.query.email.trim().toLowerCase() : '';

      if (!orderNumber) {
        res.status(400).json({ error: 'Order number is required.' });
        return;
      }

      const order = await db.getOrderByNumber(orderNumber);
      if (!order) {
        res.status(404).json({ error: 'Order not found.' });
        return;
      }

      const isAdmin = req.auth?.role === 'admin';
      const isOwner = req.auth?.sub && order.userId === req.auth.sub;
      const emailMatches = email && order.customerEmail.toLowerCase() === email;

      if (!isAdmin && !isOwner && !emailMatches) {
        res.status(403).json({
          error: 'Please enter the email address used for this order to view details.',
        });
        return;
      }

      res.json({ order });
    } catch (err) {
      console.error('GET /api/orders/lookup error:', err);
      res.status(500).json({ error: 'Unable to look up order.' });
    }
  },
);

// Customer Authentication: Register
app.post('/api/auth/register', async (req: Request, res: Response) => {
  try {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const email =
      typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (name.length < 2 || name.length > 100) {
      res.status(400).json({ error: 'Please enter your full name.' });
      return;
    }
    if (!EMAIL_RE.test(email) || email.length > 200) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ error: 'Password must be at least 8 characters.' });
      return;
    }

    const existing = await db.findUserByEmail(email);
    if (existing) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const user = await db.createUser({
      email,
      name,
      role: 'customer',
      passwordHash: hashPassword(password),
      password,
    });

    const publicUser = toPublicUser(user);
    const token = signAuthToken(publicUser);
    setSessionCookie(req, res, token);
    res.status(201).json({ token, user: publicUser });
  } catch (err) {
    if (err instanceof Error && err.message === 'EMAIL_EXISTS') {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }
    console.error('POST /api/auth/register error:', err);
    res.status(500).json({ error: 'Unable to create account.' });
  }
});

// Customer Authentication: Login
app.post('/api/auth/login', async (req: Request, res: Response) => {
  try {
    const email =
      typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }
    if (!EMAIL_RE.test(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }

    let user = await db.findUserByEmail(email);
    let authenticated = false;

    if (user && user.passwordHash !== 'supabase-auth-managed') {
      if (verifyPassword(password, user.passwordHash)) {
        authenticated = true;
        await db.ensureSupabaseAuthUser({
          email: user.email,
          password,
          name: user.name,
          role: user.role,
        });
      }
    }

    if (!authenticated) {
      const sbUser = await db.verifySupabaseAuthPassword(email, password);
      if (sbUser) {
        authenticated = true;
        user = await db.upsertMirroredUser({
          id: sbUser.id,
          email: sbUser.email,
          name: sbUser.name,
          role: sbUser.role,
          passwordHash: hashPassword(password),
          createdAt: sbUser.createdAt,
        });
      }
    }

    if (!user || !authenticated) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const publicUser = toPublicUser(user);
    const token = signAuthToken(publicUser);
    setSessionCookie(req, res, token);
    const orders = await db.listOrdersForUser(user.id, user.email);
    const wishlistIds = await db.getWishlist(user.id);

    res.json({ token, user: publicUser, orders, wishlistIds });
  } catch (err) {
    console.error('POST /api/auth/login error:', err);
    res.status(500).json({ error: 'Unable to sign in.' });
  }
});

// Logout (Clear HttpOnly session cookie with CSRF guard)
app.post('/api/auth/logout', (req: Request, res: Response) => {
  if (hasSessionCookie(req) && !hasValidCookieCsrf(req)) {
    res.status(403).json({ error: 'Cross-site request validation failed.' });
    return;
  }
  clearSessionCookie(req, res);
  res.json({ ok: true });
});

// Quiet Session Check (Returns 200 for guests without emitting 401 console errors on page load)
app.get(
  '/api/auth/session',
  optionalAuth,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      if (!req.auth) {
        res.json({ authenticated: false, user: null, orders: [], wishlistIds: [] });
        return;
      }
      const user =
        (await db.findUserById(req.auth.sub)) ??
        (req.auth.email ? await db.findUserByEmail(req.auth.email) : null);
      if (!user) {
        if (req.auth.role === 'admin') {
          res.json({
            authenticated: true,
            user: {
              id: req.auth.sub,
              email: req.auth.email,
              name: req.auth.name,
              role: 'admin',
              createdAt: new Date().toISOString(),
            },
            orders: await db.listOrdersForUser(req.auth.sub, req.auth.email),
            wishlistIds: [],
          });
          return;
        }
        res.json({ authenticated: false, user: null, orders: [], wishlistIds: [] });
        return;
      }
      const orders = await db.listOrdersForUser(user.id, user.email);
      const wishlistIds = await db.getWishlist(user.id);
      res.json({ authenticated: true, user: toPublicUser(user), orders, wishlistIds });
    } catch (err) {
      console.error('GET /api/auth/session error:', err);
      res.status(500).json({ error: 'Unable to check session.' });
    }
  },
);

// Authenticated User Profile, Orders & Wishlist
app.get('/api/auth/me', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.auth) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    const user =
      (await db.findUserById(req.auth.sub)) ??
      (req.auth.email ? await db.findUserByEmail(req.auth.email) : null);
    if (!user) {
      // Env-passcode virtual admin session
      if (req.auth.role === 'admin') {
        res.json({
          user: {
            id: req.auth.sub,
            email: req.auth.email,
            name: req.auth.name,
            role: 'admin',
            createdAt: new Date().toISOString(),
          },
          orders: await db.listOrdersForUser(req.auth.sub, req.auth.email),
          wishlistIds: [],
        });
        return;
      }
      res.status(404).json({ error: 'Account not found.' });
      return;
    }
    const orders = await db.listOrdersForUser(user.id, user.email);
    const wishlistIds = await db.getWishlist(user.id);
    res.json({ user: toPublicUser(user), orders, wishlistIds });
  } catch (err) {
    console.error('GET /api/auth/me error:', err);
    res.status(500).json({ error: 'Unable to load profile.' });
  }
});

// Authenticated Password Change
app.post(
  '/api/auth/change-password',
  requireAuth,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      if (!req.auth) {
        res.status(401).json({ error: 'Authentication required.' });
        return;
      }
      if (req.auth.sub === 'env-admin') {
        res.status(400).json({
          error: 'Passcode-based admin sessions cannot change password here.',
        });
        return;
      }

      const currentPassword =
        typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
      const newPassword =
        typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

      if (!currentPassword) {
        res.status(400).json({ error: 'Current password is required.' });
        return;
      }
      if (newPassword.length < 8 || newPassword.length > 128) {
        res.status(400).json({ error: 'New password must be at least 8 characters.' });
        return;
      }
      if (currentPassword === newPassword) {
        res.status(400).json({
          error: 'New password must differ from your current password.',
        });
        return;
      }

      const user =
        (await db.findUserById(req.auth.sub)) ??
        (req.auth.email ? await db.findUserByEmail(req.auth.email) : null);
      if (!user) {
        res.status(404).json({ error: 'Account not found.' });
        return;
      }

      let currentValid = false;
      if (user.passwordHash && user.passwordHash !== 'supabase-auth-managed') {
        currentValid = verifyPassword(currentPassword, user.passwordHash);
      }
      if (!currentValid) {
        const sbMatch = await db.verifySupabaseAuthPassword(user.email, currentPassword);
        currentValid = Boolean(sbMatch);
      }
      if (!currentValid) {
        res.status(401).json({ error: 'Current password is incorrect.' });
        return;
      }

      const newHash = hashPassword(newPassword);
      await db.updateUserPassword({
        userId: user.id,
        email: user.email,
        newPassword,
        newPasswordHash: newHash,
      });

      const publicUser = toPublicUser(user);
      const token = signAuthToken(publicUser);
      setSessionCookie(req, res, token);
      res.json({ ok: true, token });
    } catch (err) {
      console.error('POST /api/auth/change-password error:', err);
      res.status(500).json({ error: 'Unable to update password.' });
    }
  },
);

// Public Password Reset Request (Privacy-safe, dispatches via Supabase Auth when configured)
app.post('/api/auth/forgot-password', async (req: Request, res: Response) => {
  try {
    const email =
      typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    if (!EMAIL_RE.test(email) || email.length > 200) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }

    const origin =
      typeof req.headers.origin === 'string' && req.headers.origin.startsWith('http')
        ? req.headers.origin
        : undefined;
    const { dispatched } = await db.sendPasswordResetEmail(
      email,
      origin ? `${origin}/#account` : undefined,
    );

    res.json({
      ok: true,
      emailServiceConfigured: dispatched || db.isSupabaseAuthActive(),
      message: dispatched
        ? `If an account exists for ${email}, password reset instructions have been sent.`
        : 'Reset request logged. Note: automated outbound reset emails require SMTP configuration in the auth provider, or contact concierge@stylenest.com.',
    });
  } catch (err) {
    console.error('POST /api/auth/forgot-password error:', err);
    res.status(500).json({ error: 'Unable to process password reset request.' });
  }
});

// Authenticated Wishlist Sync
app.put('/api/wishlist', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.auth) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    const idsRaw = Array.isArray(req.body?.productIds) ? req.body.productIds : [];
    const cleanIds = idsRaw
      .filter((id: unknown): id is string => typeof id === 'string' && id.trim().length > 0)
      .slice(0, 100);
    const user = await db.findUserById(req.auth.sub);
    if (!user) {
      res.json({ wishlistIds: cleanIds });
      return;
    }
    const saved = await db.setWishlist(user.id, cleanIds);
    res.json({ wishlistIds: saved });
  } catch (err) {
    console.error('PUT /api/wishlist error:', err);
    res.status(500).json({ error: 'Unable to sync wishlist.' });
  }
});

// Admin Bootstrap Status
app.get('/api/admin/status', async (_req: Request, res: Response) => {
  try {
    const envPasscode = process.env.ADMIN_PASSCODE?.trim() ?? '';
    await db.ensureSupabaseReady();
    const adminClaimed = await db.isAdminClaimed();
    res.json({
      envPasscodeConfigured: envPasscode.length > 0,
      adminClaimed,
      storageMode: db.isSupabaseActive() ? 'supabase' : 'local',
    });
  } catch (err) {
    console.error('GET /api/admin/status error:', err);
    res.status(500).json({ error: 'Unable to check admin status.' });
  }
});

// Admin First-Run Claim (One-Time Bootstrap when ADMIN_PASSCODE is unset & no admin claimed)
app.post('/api/admin/claim', async (req: Request, res: Response) => {
  try {
    const envPasscode = process.env.ADMIN_PASSCODE?.trim() ?? '';
    if (envPasscode.length > 0) {
      res.status(403).json({
        error: 'Admin passcode is configured on the server. Please sign in with your passcode.',
      });
      return;
    }

    const alreadyClaimed = await db.isAdminClaimed();
    if (alreadyClaimed) {
      res.status(403).json({
        error: 'Admin access has already been claimed. Please sign in.',
      });
      return;
    }

    const email =
      typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const name =
      typeof req.body?.name === 'string' && req.body.name.trim()
        ? req.body.name.trim()
        : 'Atelier Admin';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!EMAIL_RE.test(email)) {
      res.status(400).json({ error: 'Please provide a valid admin email address.' });
      return;
    }
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ error: 'Admin password must be at least 8 characters.' });
      return;
    }

    const adminUser = await db.claimAdminAccount({
      email,
      name,
      passwordHash: hashPassword(password),
      password,
    });

    const publicUser = toPublicUser(adminUser);
    const token = signAuthToken(publicUser);
    setSessionCookie(req, res, token);
    res.status(201).json({ token, user: publicUser });
  } catch (err) {
    console.error('POST /api/admin/claim error:', err);
    res.status(500).json({ error: 'Unable to complete admin setup.' });
  }
});

// Admin Login
app.post('/api/admin/login', async (req: Request, res: Response) => {
  try {
    const email =
      typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!password) {
      res.status(400).json({ error: 'Password or passcode is required.' });
      return;
    }

    const envPasscode = process.env.ADMIN_PASSCODE?.trim() ?? '';
    if (envPasscode.length > 0 && constantTimeEqual(password, envPasscode)) {
      const publicUser = {
        id: 'env-admin',
        email: email || 'concierge@stylenest.com',
        name: 'StyleNest Admin',
        role: 'admin' as const,
        createdAt: new Date().toISOString(),
      };
      const token = signAuthToken(publicUser);
      setSessionCookie(req, res, token);
      res.json({ token, user: publicUser });
      return;
    }

    if (email) {
      const user = await db.findUserByEmail(email);
      if (user && user.role === 'admin' && verifyPassword(password, user.passwordHash)) {
        const publicUser = toPublicUser(user);
        const token = signAuthToken(publicUser);
        setSessionCookie(req, res, token);
        res.json({ token, user: publicUser });
        return;
      }
    }

    res.status(401).json({ error: 'Invalid administrator credentials.' });
  } catch (err) {
    console.error('POST /api/admin/login error:', err);
    res.status(500).json({ error: 'Unable to authenticate admin session.' });
  }
});

// Admin Dashboard Summary
app.get('/api/admin/dashboard', requireAdmin, async (_req: Request, res: Response) => {
  try {
    const [products, orders, users, subscribers] = await Promise.all([
      db.listProducts(),
      db.listOrders(),
      db.listUsers(),
      db.listSubscribers(),
    ]);

    const activeOrders = orders.filter((o) => o.status !== 'cancelled');
    const totalRevenue = activeOrders.reduce((sum, o) => sum + o.total, 0);
    const lowStockProducts = products.filter((p) => p.stock <= 8);

    const statusCounts: Record<OrderStatus, number> = {
      confirmed: 0,
      preparing: 0,
      shipped: 0,
      delivered: 0,
      cancelled: 0,
    };
    for (const order of orders) {
      statusCounts[order.status] = (statusCounts[order.status] ?? 0) + 1;
    }

    const revenueByDepartment = { men: 0, women: 0 };
    const productDeptMap = new Map(products.map((p) => [p.id, p.department]));
    for (const order of activeOrders) {
      for (const item of order.items) {
        const dept = productDeptMap.get(item.productId) ?? 'women';
        revenueByDepartment[dept] += item.price * item.quantity;
      }
    }

    res.json({
      storageMode: db.isSupabaseActive() ? 'supabase' : 'local',
      metrics: {
        totalRevenue,
        totalOrders: orders.length,
        totalProducts: products.length,
        totalCustomers: users.filter((u) => u.role === 'customer').length,
        totalSubscribers: subscribers.length,
        lowStockCount: lowStockProducts.length,
      },
      statusCounts,
      revenueByDepartment,
      recentOrders: orders.slice(0, 6),
      lowStockProducts: lowStockProducts.slice(0, 5),
    });
  } catch (err) {
    console.error('GET /api/admin/dashboard error:', err);
    res.status(500).json({ error: 'Unable to load dashboard analytics.' });
  }
});

// Admin Products CRUD
app.get('/api/admin/products', requireAdmin, async (_req: Request, res: Response) => {
  try {
    const products = await db.listProducts();
    res.json({ products });
  } catch (err) {
    console.error('GET /api/admin/products error:', err);
    res.status(500).json({ error: 'Unable to load products.' });
  }
});

app.post('/api/admin/products', requireAdmin, async (req: Request, res: Response) => {
  try {
    const body = req.body as Partial<ServerProduct>;
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const subtitle = typeof body.subtitle === 'string' ? body.subtitle.trim() : '';
    const department = body.department as Department;
    const category = body.category as ProductCategory;
    const price = Number(body.price);
    const stock = Number(body.stock ?? 10);
    const image = typeof body.image === 'string' ? body.image.trim() : '';

    if (name.length < 2 || name.length > 140) {
      res.status(400).json({ error: 'Product name is required (2–140 characters).' });
      return;
    }
    if (!VALID_DEPARTMENTS.has(department)) {
      res.status(400).json({ error: 'Department must be men or women.' });
      return;
    }
    if (!VALID_CATEGORIES.has(category)) {
      res.status(400).json({ error: 'Invalid product category.' });
      return;
    }
    if (!Number.isFinite(price) || price <= 0 || price > 100000) {
      res.status(400).json({ error: 'Price must be a valid positive number.' });
      return;
    }
    if (!Number.isInteger(stock) || stock < 0 || stock > 100000) {
      res.status(400).json({ error: 'Stock must be a non-negative integer.' });
      return;
    }
    if (!isSafeImageUrl(image)) {
      res.status(400).json({ error: 'Please provide a valid HTTP(S) or root-relative image URL.' });
      return;
    }

    const categoryLabels: Record<ProductCategory, string> = {
      outerwear: 'Outerwear',
      tailoring: 'Tailoring',
      knitwear: 'Knitwear',
      dresses: 'Dresses & Silk',
      accessories: 'Leather Goods',
    };

    const product: ServerProduct = {
      id: slugifyId(name),
      name,
      subtitle: subtitle || 'Atelier Edition',
      department,
      category,
      categoryLabel:
        typeof body.categoryLabel === 'string' && body.categoryLabel.trim()
          ? body.categoryLabel.trim()
          : categoryLabels[category],
      price,
      stock,
      isNewArrival: Boolean(body.isNewArrival ?? true),
      isFeatured: Boolean(body.isFeatured ?? false),
      collectionKicker:
        typeof body.collectionKicker === 'string' && body.collectionKicker.trim()
          ? body.collectionKicker.trim()
          : 'Autumn / Winter Atelier',
      description:
        typeof body.description === 'string' && body.description.trim()
          ? body.description.trim()
          : 'Crafted in small quantities using traceable Italian textiles and hand-finished seams.',
      composition:
        typeof body.composition === 'string' && body.composition.trim()
          ? body.composition.trim()
          : '100% Natural Atelier Fibers.',
      origin:
        typeof body.origin === 'string' && body.origin.trim()
          ? body.origin.trim()
          : 'Crafted in Milan, Italy.',
      image,
      gallery: [image],
      colors: [{ name: subtitle || 'Atelier Tone', swatchClass: 'bg-surface-variant' }],
      sizes:
        category === 'accessories'
          ? [{ label: 'OS', available: true }]
          : [
              { label: 'XS', available: true },
              { label: 'S', available: true },
              { label: 'M', available: true },
              { label: 'L', available: true },
              { label: 'XL', available: false },
            ],
      defaultSize: category === 'accessories' ? 'OS' : 'M',
      createdAt: new Date().toISOString(),
    };

    const created = await db.createProduct(product);
    res.status(201).json({ product: created });
  } catch (err) {
    console.error('POST /api/admin/products error:', err);
    res.status(500).json({ error: 'Unable to create product.' });
  }
});

app.patch('/api/admin/products/:id', requireAdmin, async (req: Request, res: Response) => {
  try {
    const existing = await db.getProductById(req.params.id);
    if (!existing) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }

    const body = req.body as Partial<ServerProduct>;
    const patch: Partial<ServerProduct> = {};

    const categoryLabels: Record<ProductCategory, string> = {
      outerwear: 'Outerwear',
      tailoring: 'Tailoring',
      knitwear: 'Knitwear',
      dresses: 'Dresses & Silk',
      accessories: 'Leather Goods',
    };

    if (body.name !== undefined) {
      const cleanName = typeof body.name === 'string' ? body.name.trim() : '';
      if (cleanName.length < 2 || cleanName.length > 140) {
        res.status(400).json({ error: 'Product name must be 2–140 characters.' });
        return;
      }
      patch.name = cleanName;
    }
    if (body.subtitle !== undefined) {
      const cleanSub = typeof body.subtitle === 'string' ? body.subtitle.trim() : '';
      if (!cleanSub) {
        res.status(400).json({ error: 'Product subtitle / color is required.' });
        return;
      }
      patch.subtitle = cleanSub.slice(0, 80);
      if (existing.colors.length <= 1) {
        patch.colors = [
          {
            name: patch.subtitle,
            swatchClass: existing.colors[0]?.swatchClass || 'bg-surface-variant',
          },
        ];
      }
    }
    if (body.department !== undefined) {
      if (!VALID_DEPARTMENTS.has(body.department)) {
        res.status(400).json({ error: 'Department must be men or women.' });
        return;
      }
      patch.department = body.department;
    }
    if (body.category !== undefined) {
      if (!VALID_CATEGORIES.has(body.category)) {
        res.status(400).json({ error: 'Invalid product category.' });
        return;
      }
      patch.category = body.category;
      if (typeof body.categoryLabel !== 'string' || !body.categoryLabel.trim()) {
        patch.categoryLabel = categoryLabels[body.category];
      }
    }
    if (typeof body.categoryLabel === 'string' && body.categoryLabel.trim()) {
      patch.categoryLabel = body.categoryLabel.trim().slice(0, 60);
    }
    if (body.price !== undefined) {
      const price = Number(body.price);
      if (!Number.isFinite(price) || price <= 0 || price > 100000) {
        res.status(400).json({ error: 'Price must be a valid positive number.' });
        return;
      }
      patch.price = price;
    }
    if (body.stock !== undefined) {
      const stock = Number(body.stock);
      if (!Number.isInteger(stock) || stock < 0 || stock > 100000) {
        res.status(400).json({ error: 'Stock must be a non-negative integer.' });
        return;
      }
      patch.stock = stock;
    }
    if (typeof body.isNewArrival === 'boolean') {
      patch.isNewArrival = body.isNewArrival;
    }
    if (typeof body.isFeatured === 'boolean') {
      patch.isFeatured = body.isFeatured;
    }
    if (typeof body.collectionKicker === 'string' && body.collectionKicker.trim()) {
      patch.collectionKicker = body.collectionKicker.trim().slice(0, 80);
    }
    if (body.description !== undefined) {
      const cleanDesc = typeof body.description === 'string' ? body.description.trim() : '';
      if (!cleanDesc) {
        res.status(400).json({ error: 'Product description cannot be empty.' });
        return;
      }
      patch.description = cleanDesc;
    }
    if (typeof body.composition === 'string' && body.composition.trim()) {
      patch.composition = body.composition.trim().slice(0, 200);
    }
    if (typeof body.origin === 'string' && body.origin.trim()) {
      patch.origin = body.origin.trim().slice(0, 120);
    }
    if (body.image !== undefined) {
      const cleanImg = typeof body.image === 'string' ? body.image.trim() : '';
      if (!isSafeImageUrl(cleanImg)) {
        res.status(400).json({ error: 'Invalid image URL.' });
        return;
      }
      patch.image = cleanImg;
      patch.gallery = [
        cleanImg,
        ...existing.gallery.filter((g, idx) => idx > 0 && g !== cleanImg),
      ];
    }

    const updated = await db.updateProduct(req.params.id, patch);
    if (!updated) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    res.json({ product: updated });
  } catch (err) {
    console.error('PATCH /api/admin/products/:id error:', err);
    res.status(500).json({ error: 'Unable to update product.' });
  }
});

app.delete('/api/admin/products/:id', requireAdmin, async (req: Request, res: Response) => {
  try {
    const ok = await db.deleteProduct(req.params.id);
    if (!ok) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    res.json({ deleted: true });
  } catch (err) {
    console.error('DELETE /api/admin/products/:id error:', err);
    res.status(500).json({ error: 'Unable to delete product.' });
  }
});

// Admin Orders Management
app.get('/api/admin/orders', requireAdmin, async (_req: Request, res: Response) => {
  try {
    const orders = await db.listOrders();
    res.json({ orders });
  } catch (err) {
    console.error('GET /api/admin/orders error:', err);
    res.status(500).json({ error: 'Unable to load orders.' });
  }
});

app.patch('/api/admin/orders/:id', requireAdmin, async (req: Request, res: Response) => {
  try {
    const status = req.body?.status as OrderStatus;
    if (!VALID_ORDER_STATUSES.has(status)) {
      res.status(400).json({ error: 'Invalid order status.' });
      return;
    }
    const updated = await db.updateOrderStatus(req.params.id, status);
    if (!updated) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    res.json({ order: updated });
  } catch (err) {
    console.error('PATCH /api/admin/orders/:id error:', err);
    res.status(500).json({ error: 'Unable to update order status.' });
  }
});

// Admin Customers & Newsletter Subscribers
app.get('/api/admin/customers', requireAdmin, async (_req: Request, res: Response) => {
  try {
    const [users, orders] = await Promise.all([db.listUsers(), db.listOrders()]);
    const customers = users.map((u) => {
      const userOrders = orders.filter(
        (o) => o.userId === u.id || o.customerEmail.toLowerCase() === u.email.toLowerCase(),
      );
      const totalSpent = userOrders
        .filter((o) => o.status !== 'cancelled')
        .reduce((sum, o) => sum + o.total, 0);
      return {
        ...toPublicUser(u),
        orderCount: userOrders.length,
        totalSpent,
      };
    });
    res.json({ customers });
  } catch (err) {
    console.error('GET /api/admin/customers error:', err);
    res.status(500).json({ error: 'Unable to load customer directory.' });
  }
});

app.get('/api/admin/subscribers', requireAdmin, async (_req: Request, res: Response) => {
  try {
    const subscribers = await db.listSubscribers();
    res.json({ subscribers });
  } catch (err) {
    console.error('GET /api/admin/subscribers error:', err);
    res.status(500).json({ error: 'Unable to load subscribers.' });
  }
});

app.delete('/api/admin/subscribers/:id', requireAdmin, async (req: Request, res: Response) => {
  try {
    const deleted = await db.deleteSubscriber(req.params.id);
    if (!deleted) {
      res.status(404).json({ error: 'Subscriber not found.' });
      return;
    }
    res.json({ deleted: true });
  } catch (err) {
    console.error('DELETE /api/admin/subscribers/:id error:', err);
    res.status(500).json({ error: 'Unable to delete subscriber.' });
  }
});

// Mount Vite Dev Middleware or Static Production Build
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

    app.listen(PORT, '0.0.0.0', () => {
    console.log(`StyleNest server running on http://0.0.0.0:${PORT}`);
  });
}

export default app;

// Start the standalone server only during local development.
if (!process.env.VERCEL) {
  startServer();
}
