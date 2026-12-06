import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { SEED_ORDERS, SEED_PRODUCTS, SEED_SUBSCRIBERS } from './seed.ts';
import type {
  NewsletterSubscriber,
  OrderStatus,
  ServerOrder,
  ServerProduct,
  ServerUser,
  UserRole,
} from './types.ts';

interface LocalStoreData {
  products: ServerProduct[];
  users: ServerUser[];
  orders: ServerOrder[];
  wishlists: Record<string, string[]>;
  subscribers: NewsletterSubscriber[];
  adminClaimed: boolean;
}

const DATA_DIR = process.env.VERCEL
  ? path.join(os.tmpdir(), 'stylenest-data')
  : path.resolve(process.cwd(), '.data');
const DATA_FILE = path.join(DATA_DIR, 'stylenest-store.json');
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
let memoryStoreFallback: LocalStoreData | null = null;

export class OrderDatabaseError extends Error {
  public readonly statusCode: number;
  public readonly publicMessage: string;

  constructor(publicMessage: string, statusCode = 500) {
    super(publicMessage);
    this.name = 'OrderDatabaseError';
    this.statusCode = statusCode;
    this.publicMessage = publicMessage;
  }
}

function getSupabaseClient(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !serviceKey) return null;
  return createClient(url, serviceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

const SEED_IMAGE_BY_ID = new Map(SEED_PRODUCTS.map((p) => [p.id, p]));
const FALLBACK_LOCAL_IMAGE = '/src/assets/images/cashmere_belted_coat_1795928631291.jpg';

function healImageUrl(url: string, productId?: string): string {
  if (!url || url.includes('lh3.googleusercontent.com/aida/')) {
    return (productId && SEED_IMAGE_BY_ID.get(productId)?.image) || FALLBACK_LOCAL_IMAGE;
  }
  return url;
}

function healProductImages(product: ServerProduct): ServerProduct {
  const seed = SEED_IMAGE_BY_ID.get(product.id);
  const image = healImageUrl(product.image, product.id);
  const gallery =
    Array.isArray(product.gallery) && product.gallery.length > 0
      ? product.gallery.map((g, idx) =>
          g.includes('lh3.googleusercontent.com/aida/')
            ? seed?.gallery[idx] || image
            : g,
        )
      : [image];
  return { ...product, image, gallery };
}

function healOrderImages(order: ServerOrder): ServerOrder {
  return {
    ...order,
    items: order.items.map((item) => ({
      ...item,
      image: healImageUrl(item.image, item.productId),
    })),
  };
}

function readLocalStore(): LocalStoreData {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, 'utf8');
      const parsed = JSON.parse(raw) as Partial<LocalStoreData>;
      return {
        products: Array.isArray(parsed.products)
          ? parsed.products.map(healProductImages)
          : [...SEED_PRODUCTS],
        users: Array.isArray(parsed.users) ? parsed.users : [],
        orders: Array.isArray(parsed.orders)
          ? parsed.orders.map(healOrderImages)
          : [...SEED_ORDERS],
        wishlists: parsed.wishlists && typeof parsed.wishlists === 'object' ? parsed.wishlists : {},
        subscribers: Array.isArray(parsed.subscribers)
          ? parsed.subscribers
          : [...SEED_SUBSCRIBERS],
        adminClaimed: Boolean(parsed.adminClaimed),
      };
    }
  } catch {
    // fallback to fresh seed
  }

  if (memoryStoreFallback) {
    return memoryStoreFallback;
  }

  const fresh: LocalStoreData = {
    products: [...SEED_PRODUCTS],
    users: [],
    orders: [...SEED_ORDERS],
    wishlists: {},
    subscribers: [...SEED_SUBSCRIBERS],
    adminClaimed: false,
  };
  writeLocalStore(fresh);
  return fresh;
}

function writeLocalStore(data: LocalStoreData): void {
  memoryStoreFallback = data;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
  } catch (err) {
    console.warn(
      'Local store file write skipped (using in-memory copy):',
      err instanceof Error ? err.message : String(err),
    );
  }
}

function mapSupabaseProduct(row: Record<string, unknown>): ServerProduct {
  const id = String(row.id);
  const rawGallery = Array.isArray(row.gallery) ? (row.gallery as string[]) : [];
  return healProductImages({
    id,
    name: String(row.name),
    subtitle: String(row.subtitle),
    department: row.department === 'men' ? 'men' : 'women',
    category: row.category as ServerProduct['category'],
    categoryLabel: String(row.category_label),
    price: Number(row.price),
    stock: Number(row.stock ?? 0),
    isNewArrival: Boolean(row.is_new_arrival),
    isFeatured: Boolean(row.is_featured),
    collectionKicker: String(row.collection_kicker),
    description: String(row.description),
    composition: String(row.composition),
    origin: String(row.origin),
    image: String(row.image ?? ''),
    gallery: rawGallery,
    colors: Array.isArray(row.colors)
      ? (row.colors as ServerProduct['colors'])
      : [],
    sizes: Array.isArray(row.sizes)
      ? (row.sizes as ServerProduct['sizes'])
      : [],
    defaultSize: String(row.default_size ?? 'M'),
    createdAt: String(row.created_at ?? new Date().toISOString()),
  });
}

function toSupabaseProductRow(product: ServerProduct): Record<string, unknown> {
  return {
    id: product.id,
    name: product.name,
    subtitle: product.subtitle,
    department: product.department,
    category: product.category,
    category_label: product.categoryLabel,
    price: product.price,
    stock: product.stock,
    is_new_arrival: product.isNewArrival,
    is_featured: product.isFeatured,
    collection_kicker: product.collectionKicker,
    description: product.description,
    composition: product.composition,
    origin: product.origin,
    image: product.image,
    gallery: product.gallery,
    colors: product.colors,
    sizes: product.sizes,
    default_size: product.defaultSize,
    created_at: product.createdAt,
  };
}

function mapSupabaseOrder(row: Record<string, unknown>): ServerOrder {
  return healOrderImages({
    id: String(row.id),
    orderNumber: String(row.order_number),
    userId: row.user_id ? String(row.user_id) : null,
    customerEmail: String(row.customer_email ?? ''),
    customerName: String(row.customer_name ?? 'StyleNest Client'),
    shippingAddress: row.shipping_address as ServerOrder['shippingAddress'],
    items: Array.isArray(row.items)
      ? (row.items as ServerOrder['items'])
      : [],
    subtotal: Number(row.subtotal ?? row.total ?? 0),
    shippingFee: Number(row.shipping_fee ?? 0),
    total: Number(row.total ?? 0),
    status: (row.status as OrderStatus) ?? 'confirmed',
    estimatedDelivery: String(
      row.estimated_delivery ?? '3 – 4 Business Days (Express Atelier Courier)',
    ),
    createdAt: String(row.created_at ?? new Date().toISOString()),
  });
}

function mapSupabaseUser(row: Record<string, unknown>): ServerUser {
  return {
    id: String(row.id),
    email: String(row.email),
    name: String(row.name),
    role: row.role === 'admin' ? 'admin' : 'customer',
    passwordHash: String(row.password_hash),
    createdAt: String(row.created_at ?? new Date().toISOString()),
  };
}

export class StoreDatabase {
  private supabase: SupabaseClient | null;
  private authClient: SupabaseClient | null;
  private seededSupabase = false;
  private checkedSupabase = false;

  constructor() {
    this.supabase = getSupabaseClient();
    this.authClient = getSupabaseClient();
  }

  public isSupabaseActive(): boolean {
    return this.supabase !== null;
  }

  public isSupabaseAuthActive(): boolean {
    return this.authClient !== null;
  }

  public async ensureSupabaseReady(): Promise<boolean> {
    if (!this.supabase) return false;
    if (this.checkedSupabase && this.seededSupabase) return true;

    try {
      const [{ data, error }, { error: usersError }] = await Promise.all([
        this.supabase.from('products').select('id'),
        this.supabase.from('users').select('id').limit(1),
      ]);

      if (error || usersError) {
        console.warn(
          'Supabase tables unavailable or schema not initialized yet; using local persistence fallback for tables:',
          error?.message || usersError?.message,
        );
        this.supabase = null;
        return false;
      }

      const existingIds = new Set((data || []).map((row) => String(row.id)));
      const missingSeeds = SEED_PRODUCTS.filter((p) => !existingIds.has(p.id));
      if (missingSeeds.length > 0) {
        const rows = missingSeeds.map(toSupabaseProductRow);
        const { error: insertError } = await this.supabase
          .from('products')
          .upsert(rows, { onConflict: 'id', ignoreDuplicates: true });
        if (insertError) {
          console.warn('Supabase seed warning:', insertError.message);
        }
      }

      this.checkedSupabase = true;
      this.seededSupabase = true;
      return true;
    } catch (err) {
      console.warn(
        'Supabase connection unavailable; using local persistence fallback:',
        err instanceof Error ? err.message : String(err),
      );
      this.supabase = null;
      return false;
    }
  }

  async listProducts(): Promise<ServerProduct[]> {
    if (await this.ensureSupabaseReady() && this.supabase) {
      const { data, error } = await this.supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) {
        console.error('Supabase listProducts failed:', error.message);
        throw new Error('Unable to load products.');
      }
      return (data || []).map((r) => mapSupabaseProduct(r as Record<string, unknown>));
    }
    return readLocalStore().products;
  }

  async getProductById(id: string): Promise<ServerProduct | null> {
    if (await this.ensureSupabaseReady() && this.supabase) {
      const { data, error } = await this.supabase
        .from('products')
        .select('*')
        .eq('id', id)
        .maybeSingle();
      if (error) {
        console.error('Supabase getProductById failed:', error.message);
        throw new Error('Unable to load product.');
      }
      return data ? mapSupabaseProduct(data as Record<string, unknown>) : null;
    }
    const store = readLocalStore();
    return store.products.find((p) => p.id === id) ?? null;
  }

  async createProduct(product: ServerProduct): Promise<ServerProduct> {
    if ((await this.ensureSupabaseReady()) && this.supabase) {
      const { data, error } = await this.supabase
        .from('products')
        .insert(toSupabaseProductRow(product))
        .select('*')
        .single();
      if (error) {
        console.error('Supabase createProduct failed:', error.message);
        throw new Error('Unable to create product.');
      }
      return mapSupabaseProduct(data as Record<string, unknown>);
    }
    const store = readLocalStore();
    store.products.unshift(product);
    writeLocalStore(store);
    return product;
  }

  async updateProduct(
    id: string,
    patch: Partial<ServerProduct>,
  ): Promise<ServerProduct | null> {
    if ((await this.ensureSupabaseReady()) && this.supabase) {
      const existing = await this.getProductById(id);
      if (!existing) return null;
      const merged: ServerProduct = { ...existing, ...patch, id };
      const { data, error } = await this.supabase
        .from('products')
        .update(toSupabaseProductRow(merged))
        .eq('id', id)
        .select('*')
        .single();
      if (error) {
        console.error('Supabase updateProduct failed:', error.message);
        throw new Error('Unable to update product.');
      }
      return mapSupabaseProduct(data as Record<string, unknown>);
    }
    const store = readLocalStore();
    const index = store.products.findIndex((p) => p.id === id);
    if (index === -1) return null;
    store.products[index] = { ...store.products[index], ...patch, id };
    writeLocalStore(store);
    return store.products[index];
  }

  async deleteProduct(id: string): Promise<boolean> {
    if ((await this.ensureSupabaseReady()) && this.supabase) {
      const { data, error } = await this.supabase
        .from('products')
        .delete()
        .eq('id', id)
        .select('id');
      if (error) {
        console.error('Supabase deleteProduct failed:', error.message);
        throw new Error('Unable to delete product.');
      }
      return Boolean(data && data.length > 0);
    }
    const store = readLocalStore();
    const before = store.products.length;
    store.products = store.products.filter((p) => p.id !== id);
    if (store.products.length === before) return false;
    writeLocalStore(store);
    return true;
  }

  async decrementStock(productId: string, quantity: number): Promise<void> {
    const product = await this.getProductById(productId);
    if (!product) return;
    const nextStock = Math.max(0, product.stock - quantity);
    if ((await this.ensureSupabaseReady()) && this.supabase) {
      const { error } = await this.supabase
        .from('products')
        .update({ stock: nextStock, updated_at: new Date().toISOString() })
        .eq('id', productId);
      if (error) {
        console.warn('Supabase decrementStock warning:', error.message);
      }
      return;
    }
    await this.updateProduct(productId, { stock: nextStock });
  }

  private async findSupabaseAuthUserByEmail(
    email: string,
  ): Promise<{ id: string; email: string; name: string; role: UserRole; createdAt: string } | null> {
    if (!this.authClient) return null;
    const normalized = email.trim().toLowerCase();
    try {
      const { data, error } = await this.authClient.auth.admin.listUsers({
        page: 1,
        perPage: 1000,
      });
      if (error || !data?.users) return null;
      const match = data.users.find((u) => u.email?.toLowerCase() === normalized);
      if (!match || !match.email) return null;
      const meta = (match.user_metadata || {}) as Record<string, unknown>;
      return {
        id: match.id,
        email: match.email.toLowerCase(),
        name:
          typeof meta.name === 'string' && meta.name.trim()
            ? meta.name.trim()
            : match.email.split('@')[0],
        role: meta.role === 'admin' ? 'admin' : 'customer',
        createdAt: match.created_at || new Date().toISOString(),
      };
    } catch {
      return null;
    }
  }

  async verifySupabaseAuthPassword(
    email: string,
    password: string,
  ): Promise<{ id: string; email: string; name: string; role: UserRole; createdAt: string } | null> {
    const ephemeral = getSupabaseClient();
    if (!ephemeral) return null;
    try {
      const { data, error } = await ephemeral.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });
      if (error || !data?.user || !data.user.email) return null;
      const meta = (data.user.user_metadata || {}) as Record<string, unknown>;
      return {
        id: data.user.id,
        email: data.user.email.toLowerCase(),
        name:
          typeof meta.name === 'string' && meta.name.trim()
            ? meta.name.trim()
            : data.user.email.split('@')[0],
        role: meta.role === 'admin' ? 'admin' : 'customer',
        createdAt: data.user.created_at || new Date().toISOString(),
      };
    } catch {
      return null;
    }
  }

  async ensureSupabaseAuthUser(input: {
    email: string;
    password: string;
    name: string;
    role: UserRole;
  }): Promise<string | null> {
    if (!this.authClient) return null;
    const normalized = input.email.trim().toLowerCase();
    const { data, error } = await this.authClient.auth.admin.createUser({
      email: normalized,
      password: input.password,
      email_confirm: true,
      user_metadata: {
        name: input.name.trim(),
        role: input.role,
      },
    });
    if (!error && data?.user) {
      return data.user.id;
    }
    const existing = await this.findSupabaseAuthUserByEmail(normalized);
    return existing?.id ?? null;
  }

  async upsertMirroredUser(input: {
    id: string;
    email: string;
    name: string;
    role: UserRole;
    passwordHash: string;
    createdAt?: string;
  }): Promise<ServerUser> {
    const normalizedEmail = input.email.trim().toLowerCase();
    if ((await this.ensureSupabaseReady()) && this.supabase) {
      const { data: byEmail } = await this.supabase
        .from('users')
        .select('*')
        .eq('email', normalizedEmail)
        .maybeSingle();
      if (byEmail) {
        return mapSupabaseUser(byEmail as Record<string, unknown>);
      }
      const { data, error } = await this.supabase
        .from('users')
        .insert({
          ...(UUID_RE.test(input.id) ? { id: input.id } : {}),
          email: normalizedEmail,
          name: input.name.trim(),
          role: input.role,
          password_hash: input.passwordHash,
        })
        .select('*')
        .single();
      if (!error && data) {
        return mapSupabaseUser(data as Record<string, unknown>);
      }
      if (error) {
        console.warn('Supabase upsertMirroredUser warning:', error.message);
      }
      return {
        id: input.id,
        email: normalizedEmail,
        name: input.name.trim(),
        role: input.role,
        passwordHash: input.passwordHash,
        createdAt: input.createdAt || new Date().toISOString(),
      };
    }

    const store = readLocalStore();
    const existing = store.users.find((u) => u.email.toLowerCase() === normalizedEmail);
    if (existing) return existing;
    const created: ServerUser = {
      id: input.id,
      email: normalizedEmail,
      name: input.name.trim(),
      role: input.role,
      passwordHash: input.passwordHash,
      createdAt: input.createdAt || new Date().toISOString(),
    };
    store.users.push(created);
    writeLocalStore(store);
    return created;
  }

  async findUserByEmail(email: string): Promise<ServerUser | null> {
    const normalized = email.trim().toLowerCase();
    if ((await this.ensureSupabaseReady()) && this.supabase) {
      const { data, error } = await this.supabase
        .from('users')
        .select('*')
        .eq('email', normalized)
        .maybeSingle();
      if (error) {
        console.error('Supabase findUserByEmail failed:', error.message);
        throw new Error('Unable to look up account.');
      }
      if (data) return mapSupabaseUser(data as Record<string, unknown>);
    } else {
      const store = readLocalStore();
      const localMatch = store.users.find((u) => u.email.toLowerCase() === normalized);
      if (localMatch) return localMatch;
    }

    const authMatch = await this.findSupabaseAuthUserByEmail(normalized);
    if (authMatch) {
      return {
        id: authMatch.id,
        email: authMatch.email,
        name: authMatch.name,
        role: authMatch.role,
        passwordHash: 'supabase-auth-managed',
        createdAt: authMatch.createdAt,
      };
    }
    return null;
  }

  async findUserById(id: string): Promise<ServerUser | null> {
    if ((await this.ensureSupabaseReady()) && this.supabase) {
      if (UUID_RE.test(id)) {
        const { data, error } = await this.supabase
          .from('users')
          .select('*')
          .eq('id', id)
          .maybeSingle();
        if (error) {
          console.error('Supabase findUserById failed:', error.message);
          throw new Error('Unable to load account.');
        }
        if (data) return mapSupabaseUser(data as Record<string, unknown>);
      }
    } else {
      const store = readLocalStore();
      const localMatch = store.users.find((u) => u.id === id);
      if (localMatch) return localMatch;
    }

    if (this.authClient) {
      try {
        const { data, error } = await this.authClient.auth.admin.getUserById(id);
        if (!error && data?.user?.email) {
          const meta = (data.user.user_metadata || {}) as Record<string, unknown>;
          return {
            id: data.user.id,
            email: data.user.email.toLowerCase(),
            name:
              typeof meta.name === 'string' && meta.name.trim()
                ? meta.name.trim()
                : data.user.email.split('@')[0],
            role: meta.role === 'admin' ? 'admin' : 'customer',
            passwordHash: 'supabase-auth-managed',
            createdAt: data.user.created_at || new Date().toISOString(),
          };
        }
      } catch {
        // ignore lookup failure
      }
    }
    return null;
  }

  async createUser(input: {
    email: string;
    name: string;
    role: UserRole;
    passwordHash: string;
    password?: string;
  }): Promise<ServerUser> {
    const normalizedEmail = input.email.trim().toLowerCase();
    let authUserId: string | undefined;

    if (this.authClient && input.password) {
      const { data: authData, error: authError } =
        await this.authClient.auth.admin.createUser({
          email: normalizedEmail,
          password: input.password,
          email_confirm: true,
          user_metadata: {
            name: input.name.trim(),
            role: input.role,
          },
        });
      if (authError) {
        const msg = authError.message.toLowerCase();
        if (msg.includes('already') || msg.includes('registered') || msg.includes('exists')) {
          throw new Error('EMAIL_EXISTS');
        }
        console.error('Supabase Auth admin.createUser failed:', authError.message);
        throw new Error('Unable to register user in Supabase Authentication.');
      }
      authUserId = authData.user?.id;
    }

    if ((await this.ensureSupabaseReady()) && this.supabase) {
      const payload: Record<string, unknown> = {
        email: normalizedEmail,
        name: input.name.trim(),
        role: input.role,
        password_hash: input.passwordHash,
      };
      if (authUserId && UUID_RE.test(authUserId)) {
        payload.id = authUserId;
      }
      const { data, error } = await this.supabase
        .from('users')
        .insert(payload)
        .select('*')
        .single();
      if (error) {
        console.error('Supabase createUser warning:', error.message);
        const { data: existingRow } = await this.supabase
          .from('users')
          .select('*')
          .eq('email', normalizedEmail)
          .maybeSingle();
        if (existingRow) {
          return mapSupabaseUser(existingRow as Record<string, unknown>);
        }
        if (authUserId) {
          return {
            id: authUserId,
            email: normalizedEmail,
            name: input.name.trim(),
            role: input.role,
            passwordHash: input.passwordHash,
            createdAt: new Date().toISOString(),
          };
        }
        throw new Error('Unable to create user account.');
      }
      return mapSupabaseUser(data as Record<string, unknown>);
    }

    const store = readLocalStore();
    const user: ServerUser = {
      id: authUserId || crypto.randomUUID(),
      email: normalizedEmail,
      name: input.name.trim(),
      role: input.role,
      passwordHash: input.passwordHash,
      createdAt: new Date().toISOString(),
    };
    store.users.push(user);
    writeLocalStore(store);
    return user;
  }

  async updateUserPassword(input: {
    userId: string;
    email: string;
    newPassword: string;
    newPasswordHash: string;
  }): Promise<boolean> {
    const normalizedEmail = input.email.trim().toLowerCase();

    if (this.authClient) {
      let authId = UUID_RE.test(input.userId) ? input.userId : null;
      if (!authId) {
        const match = await this.findSupabaseAuthUserByEmail(normalizedEmail);
        authId = match?.id ?? null;
      }
      if (authId) {
        const { error } = await this.authClient.auth.admin.updateUserById(authId, {
          password: input.newPassword,
        });
        if (error) {
          console.error('Supabase Auth password update failed:', error.message);
          throw new Error('Unable to update password.');
        }
      }
    }

    if ((await this.ensureSupabaseReady()) && this.supabase) {
      const { error } = await this.supabase
        .from('users')
        .update({ password_hash: input.newPasswordHash })
        .eq('email', normalizedEmail);
      if (error) {
        console.error('Supabase users password_hash update failed:', error.message);
        throw new Error('Unable to update password.');
      }
      return true;
    }

    const store = readLocalStore();
    const idx = store.users.findIndex((u) => u.email.toLowerCase() === normalizedEmail);
    if (idx === -1) return false;
    store.users[idx] = { ...store.users[idx], passwordHash: input.newPasswordHash };
    writeLocalStore(store);
    return true;
  }

  async sendPasswordResetEmail(
    email: string,
    redirectTo?: string,
  ): Promise<{ dispatched: boolean }> {
    const ephemeral = getSupabaseClient();
    if (!ephemeral) {
      return { dispatched: false };
    }
    try {
      const { error } = await ephemeral.auth.resetPasswordForEmail(
        email.trim().toLowerCase(),
        redirectTo ? { redirectTo } : undefined,
      );
      if (error) {
        console.warn('Supabase resetPasswordForEmail warning:', error.message);
        return { dispatched: false };
      }
      return { dispatched: true };
    } catch (err) {
      console.warn(
        'Supabase resetPasswordForEmail error:',
        err instanceof Error ? err.message : String(err),
      );
      return { dispatched: false };
    }
  }

  async listUsers(): Promise<ServerUser[]> {
    let baseUsers: ServerUser[] = [];
    if ((await this.ensureSupabaseReady()) && this.supabase) {
      const { data, error } = await this.supabase
        .from('users')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) {
        console.error('Supabase listUsers failed:', error.message);
        throw new Error('Unable to load customer accounts.');
      }
      baseUsers = (data || []).map((r) => mapSupabaseUser(r as Record<string, unknown>));
    } else {
      baseUsers = readLocalStore().users;
    }

    if (!this.authClient) return baseUsers;

    try {
      const { data: authList, error: authErr } = await this.authClient.auth.admin.listUsers({
        page: 1,
        perPage: 1000,
      });
      if (authErr || !authList?.users) return baseUsers;

      const byEmail = new Map(baseUsers.map((u) => [u.email.toLowerCase(), u]));
      for (const au of authList.users) {
        if (!au.email) continue;
        const lower = au.email.toLowerCase();
        if (!byEmail.has(lower)) {
          const meta = (au.user_metadata || {}) as Record<string, unknown>;
          byEmail.set(lower, {
            id: au.id,
            email: lower,
            name:
              typeof meta.name === 'string' && meta.name.trim()
                ? meta.name.trim()
                : lower.split('@')[0],
            role: meta.role === 'admin' ? 'admin' : 'customer',
            passwordHash: 'supabase-auth-managed',
            createdAt: au.created_at || new Date().toISOString(),
          });
        }
      }
      return Array.from(byEmail.values()).sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
    } catch {
      return baseUsers;
    }
  }

  async isAdminClaimed(): Promise<boolean> {
    if ((await this.ensureSupabaseReady()) && this.supabase) {
      const { data, error } = await this.supabase
        .from('users')
        .select('id')
        .eq('role', 'admin')
        .limit(1);
      if (error) {
        console.error('Supabase isAdminClaimed failed:', error.message);
        return false;
      }
      return Boolean(data && data.length > 0);
    }
    const store = readLocalStore();
    return store.adminClaimed || store.users.some((u) => u.role === 'admin');
  }

  async claimAdminAccount(input: {
    email: string;
    name: string;
    passwordHash: string;
    password?: string;
  }): Promise<ServerUser> {
    const normalized = input.email.trim().toLowerCase();
    if (this.authClient && input.password) {
      await this.ensureSupabaseAuthUser({
        email: normalized,
        password: input.password,
        name: input.name,
        role: 'admin',
      });
    }

    if ((await this.ensureSupabaseReady()) && this.supabase) {
      const existing = await this.findUserByEmail(normalized);
      if (existing && existing.passwordHash !== 'supabase-auth-managed') {
        const { data, error } = await this.supabase
          .from('users')
          .update({
            role: 'admin',
            name: input.name.trim(),
            password_hash: input.passwordHash,
          })
          .eq('id', existing.id)
          .select('*')
          .single();
        if (error) {
          console.error('Supabase claimAdminAccount update failed:', error.message);
          throw new Error('Unable to claim admin account.');
        }
        return mapSupabaseUser(data as Record<string, unknown>);
      }
      return this.createUser({
        email: normalized,
        name: input.name.trim(),
        role: 'admin',
        passwordHash: input.passwordHash,
      });
    }

    const store = readLocalStore();
    const idx = store.users.findIndex((u) => u.email.toLowerCase() === normalized);
    let adminUser: ServerUser;
    if (idx >= 0) {
      store.users[idx] = {
        ...store.users[idx],
        name: input.name.trim(),
        role: 'admin',
        passwordHash: input.passwordHash,
      };
      adminUser = store.users[idx];
    } else {
      const authMatch = await this.findSupabaseAuthUserByEmail(normalized);
      adminUser = {
        id: authMatch?.id || crypto.randomUUID(),
        email: normalized,
        name: input.name.trim(),
        role: 'admin',
        passwordHash: input.passwordHash,
        createdAt: new Date().toISOString(),
      };
      store.users.push(adminUser);
    }
    store.adminClaimed = true;
    writeLocalStore(store);
    return adminUser;
  }

  async listOrders(): Promise<ServerOrder[]> {
    if ((await this.ensureSupabaseReady()) && this.supabase) {
      const { data, error } = await this.supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) {
        console.error('Supabase listOrders failed:', error.message);
        throw new Error('Unable to load orders.');
      }
      return (data || []).map((r) => mapSupabaseOrder(r as Record<string, unknown>));
    }
    return [...readLocalStore().orders].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  }

  async listOrdersForUser(userId: string, email?: string): Promise<ServerOrder[]> {
    const cleanEmail = email?.trim().toLowerCase();
    if ((await this.ensureSupabaseReady()) && this.supabase) {
      let query = this.supabase.from('orders').select('*');
      if (UUID_RE.test(userId) && cleanEmail) {
        query = query.or(`user_id.eq.${userId},customer_email.eq.${cleanEmail}`);
      } else if (UUID_RE.test(userId)) {
        query = query.eq('user_id', userId);
      } else if (cleanEmail) {
        query = query.eq('customer_email', cleanEmail);
      } else {
        return [];
      }
      const { data, error } = await query.order('created_at', { ascending: false });
      if (error) {
        console.error('Supabase listOrdersForUser failed:', error.message);
        throw new Error('Unable to load user orders.');
      }
      return (data || []).map((r) => mapSupabaseOrder(r as Record<string, unknown>));
    }
    return readLocalStore()
      .orders.filter(
        (o) =>
          o.userId === userId ||
          (cleanEmail ? o.customerEmail.toLowerCase() === cleanEmail : false),
      )
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async getOrderByNumber(orderNumber: string): Promise<ServerOrder | null> {
    const clean = orderNumber.trim().toUpperCase();
    if (!clean) return null;
    const normalized = clean.startsWith('#') ? clean : `#${clean}`;
    const withoutHash = clean.startsWith('#') ? clean.slice(1) : clean;
    if ((await this.ensureSupabaseReady()) && this.supabase) {
      const { data, error } = await this.supabase
        .from('orders')
        .select('*')
        .or(`order_number.ilike.${normalized},order_number.ilike.${withoutHash}`)
        .limit(1)
        .maybeSingle();
      if (error) {
        console.error('Supabase getOrderByNumber failed:', error.message);
        throw new Error('Unable to find order.');
      }
      return data ? mapSupabaseOrder(data as Record<string, unknown>) : null;
    }
    return (
      readLocalStore().orders.find((o) => {
        const ord = o.orderNumber.trim().toUpperCase();
        return ord === normalized || ord === withoutHash;
      }) ?? null
    );
  }

  private async resolveOrderUserId(
    userId: string | null,
    email: string,
    name: string,
  ): Promise<string | null> {
    if (!this.supabase) return userId;
    const normalizedEmail = email.trim().toLowerCase();

    try {
      if (userId && UUID_RE.test(userId)) {
        const { data: matchById } = await this.supabase
          .from('users')
          .select('id')
          .eq('id', userId)
          .maybeSingle();
        if (matchById?.id) {
          return String(matchById.id);
        }
      }

      const { data: matchByEmail } = await this.supabase
        .from('users')
        .select('id')
        .eq('email', normalizedEmail)
        .maybeSingle();
      if (matchByEmail?.id) {
        return String(matchByEmail.id);
      }

      if (userId && UUID_RE.test(userId)) {
        const { data: inserted, error: insertErr } = await this.supabase
          .from('users')
          .insert({
            id: userId,
            email: normalizedEmail,
            name: name.trim() || 'StyleNest Client',
            role: 'customer',
            password_hash: 'supabase-auth-managed',
          })
          .select('id')
          .maybeSingle();
        if (!insertErr && inserted?.id) {
          return String(inserted.id);
        }
      }
    } catch (err) {
      console.warn(
        'resolveOrderUserId warning:',
        err instanceof Error ? err.message : String(err),
      );
    }

    return null;
  }

  async createOrder(
    order: Omit<ServerOrder, 'id' | 'createdAt'>,
    accountContext?: { email?: string; name?: string },
  ): Promise<ServerOrder> {
    if ((await this.ensureSupabaseReady()) && this.supabase) {
      const accountEmail = accountContext?.email || order.customerEmail;
      const accountName = accountContext?.name || order.customerName;
      const resolvedUserId = await this.resolveOrderUserId(
        order.userId,
        accountEmail,
        accountName,
      );

      const insertPayload: Record<string, unknown> = {
        id: crypto.randomUUID(),
        order_number: order.orderNumber,
        user_id: resolvedUserId,
        customer_email: order.customerEmail,
        customer_name: order.customerName,
        shipping_address: order.shippingAddress,
        items: order.items,
        subtotal: order.subtotal,
        shipping_fee: order.shippingFee,
        total: order.total,
        status: order.status,
        estimated_delivery: order.estimatedDelivery,
      };

      for (let attempt = 0; attempt < 6; attempt++) {
        const { data, error } = await this.supabase
          .from('orders')
          .insert(insertPayload)
          .select('*')
          .single();

        if (!error && data) {
          return mapSupabaseOrder(data as Record<string, unknown>);
        }

        const rawMsg = error?.message || '';
        const msg = rawMsg.toLowerCase();
        const code = (error as { code?: string } | null)?.code || '';

        if ((code === '23503' || msg.includes('foreign key')) && insertPayload.user_id !== null) {
          console.warn('Order user_id FK fallback to null:', rawMsg);
          insertPayload.user_id = null;
          continue;
        }

        if (code === '23505' || msg.includes('duplicate key') || msg.includes('order_number')) {
          insertPayload.id = crypto.randomUUID();
          insertPayload.order_number = `#SN-2026-${100000 + crypto.randomInt(0, 900000)}`;
          continue;
        }

        if (code === 'PGRST204' || code === '42703' || msg.includes('column')) {
          const match = rawMsg.match(/['"]([a-z0-9_]+)['"]\s*(?:column|of)/i) ||
            rawMsg.match(/column\s+['"]?([a-z0-9_]+)['"]?/i);
          const badCol = match?.[1];
          if (badCol && badCol in insertPayload && badCol !== 'order_number') {
            console.warn(`Order schema fallback stripping column "${badCol}":`, rawMsg);
            delete insertPayload[badCol];
            continue;
          }
        }

        if (code === '22P02' && msg.includes('integer')) {
          insertPayload.subtotal = Math.round(Number(insertPayload.subtotal) || 0);
          insertPayload.shipping_fee = Math.round(Number(insertPayload.shipping_fee) || 0);
          insertPayload.total = Math.round(Number(insertPayload.total) || 0);
          continue;
        }

        if (code === '42P01' || code === 'PGRST205' || msg.includes('does not exist')) {
          console.error('Supabase orders table missing:', rawMsg);
          throw new OrderDatabaseError(
            'Orders table is not initialized in Supabase. Please run supabase/schema.sql in your Supabase SQL Editor.',
            503,
          );
        }

        if (code === '42501' || msg.includes('row-level security') || msg.includes('permission denied')) {
          console.error('Supabase orders RLS/permission error:', rawMsg);
          throw new OrderDatabaseError(
            'Order creation was blocked by database permissions. Verify SUPABASE_SERVICE_ROLE_KEY in your environment settings.',
            503,
          );
        }

        console.error('Supabase createOrder failed:', { code, message: rawMsg });
        throw new OrderDatabaseError(
          `Unable to place order (${code || 'DB_ERROR'}: ${rawMsg || 'Database write failed'}).`,
          500,
        );
      }

      throw new OrderDatabaseError('Unable to place order after retries.', 500);
    }

    const store = readLocalStore();
    const created: ServerOrder = {
      ...order,
      id: `ord-${crypto.randomUUID().slice(0, 8)}`,
      createdAt: new Date().toISOString(),
    };
    store.orders.unshift(created);
    writeLocalStore(store);
    return created;
  }

  async updateOrderStatus(id: string, status: OrderStatus): Promise<ServerOrder | null> {
    if ((await this.ensureSupabaseReady()) && this.supabase) {
      const { data, error } = await this.supabase
        .from('orders')
        .update({ status })
        .eq('id', id)
        .select('*')
        .maybeSingle();
      if (error) {
        console.error('Supabase updateOrderStatus failed:', error.message);
        throw new Error('Unable to update order status.');
      }
      return data ? mapSupabaseOrder(data as Record<string, unknown>) : null;
    }
    const store = readLocalStore();
    const index = store.orders.findIndex((o) => o.id === id);
    if (index === -1) return null;
    store.orders[index] = { ...store.orders[index], status };
    writeLocalStore(store);
    return store.orders[index];
  }

  async getWishlist(userId: string): Promise<string[]> {
    if ((await this.ensureSupabaseReady()) && this.supabase) {
      if (!UUID_RE.test(userId)) return [];
      const { data, error } = await this.supabase
        .from('wishlists')
        .select('product_ids')
        .eq('user_id', userId)
        .maybeSingle();
      if (error) {
        console.error('Supabase getWishlist failed:', error.message);
        return [];
      }
      return data && Array.isArray(data.product_ids)
        ? (data.product_ids as string[])
        : [];
    }
    const store = readLocalStore();
    return store.wishlists[userId] ?? [];
  }

  async setWishlist(userId: string, productIds: string[]): Promise<string[]> {
    if ((await this.ensureSupabaseReady()) && this.supabase) {
      if (!UUID_RE.test(userId)) return productIds;
      const { error } = await this.supabase
        .from('wishlists')
        .upsert({
          user_id: userId,
          product_ids: productIds,
          updated_at: new Date().toISOString(),
        });
      if (error) {
        console.warn('Supabase setWishlist warning:', error.message);
        return productIds;
      }
      return productIds;
    }
    const store = readLocalStore();
    store.wishlists[userId] = productIds;
    writeLocalStore(store);
    return productIds;
  }

  async listSubscribers(): Promise<NewsletterSubscriber[]> {
    if ((await this.ensureSupabaseReady()) && this.supabase) {
      const { data, error } = await this.supabase
        .from('newsletter_subscribers')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) {
        console.error('Supabase listSubscribers failed:', error.message);
        throw new Error('Unable to load subscribers.');
      }
      return (data || []).map((r) => ({
        id: String((r as Record<string, unknown>).id),
        email: String((r as Record<string, unknown>).email),
        createdAt: String((r as Record<string, unknown>).created_at),
      }));
    }
    return readLocalStore().subscribers;
  }

  async addSubscriber(email: string): Promise<NewsletterSubscriber> {
    const normalized = email.trim().toLowerCase();
    if ((await this.ensureSupabaseReady()) && this.supabase) {
      const { data: existing } = await this.supabase
        .from('newsletter_subscribers')
        .select('*')
        .eq('email', normalized)
        .maybeSingle();
      if (existing) {
        return {
          id: String((existing as Record<string, unknown>).id),
          email: String((existing as Record<string, unknown>).email),
          createdAt: String((existing as Record<string, unknown>).created_at),
        };
      }
      const { data, error } = await this.supabase
        .from('newsletter_subscribers')
        .insert({ email: normalized })
        .select('*')
        .single();
      if (error) {
        console.error('Supabase addSubscriber failed:', error.message);
        throw new Error('Unable to subscribe at this time.');
      }
      return {
        id: String((data as Record<string, unknown>).id),
        email: String((data as Record<string, unknown>).email),
        createdAt: String((data as Record<string, unknown>).created_at),
      };
    }

    const store = readLocalStore();
    const existing = store.subscribers.find(
      (s) => s.email.toLowerCase() === normalized,
    );
    if (existing) return existing;
    const created: NewsletterSubscriber = {
      id: `sub-${crypto.randomUUID().slice(0, 8)}`,
      email: normalized,
      createdAt: new Date().toISOString(),
    };
    store.subscribers.unshift(created);
    writeLocalStore(store);
    return created;
  }

  async deleteSubscriber(id: string): Promise<boolean> {
    if ((await this.ensureSupabaseReady()) && this.supabase) {
      const { data, error } = await this.supabase
        .from('newsletter_subscribers')
        .delete()
        .eq('id', id)
        .select('id');
      if (error) {
        console.error('Supabase deleteSubscriber failed:', error.message);
        throw new Error('Unable to remove subscriber.');
      }
      return Boolean(data && data.length > 0);
    }
    const store = readLocalStore();
    const before = store.subscribers.length;
    store.subscribers = store.subscribers.filter((s) => s.id !== id);
    if (store.subscribers.length === before) return false;
    writeLocalStore(store);
    return true;
  }
}
