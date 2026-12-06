import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PRODUCTS } from './data/catalog';
import { AuthProvider, useAuth } from './context/AuthContext';
import { api } from './lib/api';
import { CartItem, OrderReceipt, PageRoute, Product } from './types/store';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { WishlistDrawer } from './components/WishlistDrawer';
import { SizeGuideModal } from './components/SizeGuideModal';
import { AuthModal } from './components/AuthModal';
import { HomePage } from './pages/HomePage';
import { CollectionPage } from './pages/CollectionPage';
import { ProductDetailsPage } from './pages/ProductDetailsPage';
import { SearchResultsPage } from './pages/SearchResultsPage';
import { ShoppingCartPage } from './pages/ShoppingCartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrderConfirmationPage } from './pages/OrderConfirmationPage';
import { AccountPage } from './pages/AccountPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { LegalPage } from './pages/LegalPage';
import { AtelierInfoPage } from './pages/AtelierInfoPage';

const STATIC_ROUTES = new Set<PageRoute>([
  'home',
  'men',
  'women',
  'search',
  'cart',
  'checkout',
  'confirmation',
  'account',
  'admin',
  'privacy',
  'terms',
  'about',
  'contact',
]);

function resolveSegment(
  segment: string,
  catalog: Product[],
  defaultId: string,
): { route: PageRoute; productId: string; sectionId?: string } {
  const clean = segment.replace(/^\/+|\/+$/g, '').toLowerCase();
  if (!clean || clean === 'home' || clean === 'index.html') {
    return { route: 'home', productId: defaultId };
  }
  if (clean === 'new-arrivals' || clean === 'collections') {
    return { route: 'home', productId: defaultId, sectionId: clean };
  }
  if (STATIC_ROUTES.has(clean as PageRoute)) {
    return { route: clean as PageRoute, productId: defaultId };
  }
  if (clean.startsWith('product/')) {
    const id = segment.replace(/^\/+|\/+$/g, '').slice('product/'.length);
    const match = catalog.find((p) => p.id === id);
    return { route: 'product', productId: match ? match.id : defaultId };
  }
  return { route: 'not-found', productId: defaultId };
}

function parseAppRoute(catalog: Product[]): {
  route: PageRoute;
  productId: string;
  sectionId?: string;
} {
  const defaultId = catalog[0]?.id || PRODUCTS[0].id;
  const hash = window.location.hash.replace(/^#/, '');
  if (hash) {
    return resolveSegment(hash, catalog, defaultId);
  }
  const pathname = window.location.pathname.replace(/^\/+|\/+$/g, '');
  if (pathname) {
    return resolveSegment(pathname, catalog, defaultId);
  }
  return { route: 'home', productId: defaultId };
}

function healCartItems(items: CartItem[]): CartItem[] {
  return items.map((item) => {
    if (!item.image || item.image.includes('lh3.googleusercontent.com/aida/')) {
      const match = PRODUCTS.find((p) => p.id === item.productId);
      return { ...item, image: match?.image || PRODUCTS[0].image };
    }
    return item;
  });
}

function AppContent() {
  const { isAuthenticated, hydratedWishlistIds, logoutVersion } = useAuth();
  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const initial = parseAppRoute(PRODUCTS);
  const [route, setRoute] = useState<PageRoute>(initial.route);
  const [selectedProductId, setSelectedProductId] = useState<string>(initial.productId);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const scrollTimerRef = useRef<number | null>(null);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = window.localStorage.getItem('stylenest_cart_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return healCartItems(parsed);
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });

  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    try {
      const saved = window.localStorage.getItem('stylenest_wishlist_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });

  const [lastReceipt, setLastReceipt] = useState<OrderReceipt | null>(() => {
    try {
      const saved = window.localStorage.getItem('stylenest_receipt_v1');
      if (saved) {
        const parsed = JSON.parse(saved) as OrderReceipt;
        if (parsed && parsed.orderNumber) {
          return {
            ...parsed,
            items: Array.isArray(parsed.items) ? healCartItems(parsed.items) : [],
          };
        }
      }
    } catch {
      // ignore storage errors
    }
    return null;
  });

  const loadProducts = useCallback(async () => {
    try {
      const res = await api.fetchProducts();
      if (Array.isArray(res.products) && res.products.length > 0) {
        setProducts(res.products);
        const currentTarget =
          window.location.hash.replace(/^#/, '') ||
          window.location.pathname.replace(/^\/+|\/+$/g, '');
        if (currentTarget.startsWith('product/')) {
          const id = currentTarget.slice('product/'.length);
          if (res.products.some((p) => p.id === id)) {
            setSelectedProductId(id);
          }
        }
      }
    } catch {
      // Keep initial catalog fallback if backend is temporarily unreachable
    }
  }, []);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  useEffect(() => {
    return () => {
      if (scrollTimerRef.current !== null) {
        window.clearTimeout(scrollTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem('stylenest_cart_v1', JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem('stylenest_wishlist_v1', JSON.stringify(wishlistIds));
    } catch {
      // ignore
    }
  }, [wishlistIds]);

  useEffect(() => {
    try {
      if (lastReceipt) {
        window.localStorage.setItem('stylenest_receipt_v1', JSON.stringify(lastReceipt));
      } else {
        window.localStorage.removeItem('stylenest_receipt_v1');
      }
    } catch {
      // ignore
    }
  }, [lastReceipt]);

  useEffect(() => {
    if (logoutVersion === 0) return;
    setWishlistIds([]);
    setLastReceipt(null);
    try {
      window.localStorage.removeItem('stylenest_wishlist_v1');
      window.localStorage.removeItem('stylenest_receipt_v1');
    } catch {
      // ignore
    }
  }, [logoutVersion]);

  useEffect(() => {
    if (hydratedWishlistIds === null) return;
    setWishlistIds((prev) => {
      const merged = Array.from(new Set([...prev, ...hydratedWishlistIds]));
      if (isAuthenticated && merged.length !== hydratedWishlistIds.length) {
        void api.syncWishlist(merged).catch(() => {});
      }
      return merged;
    });
  }, [hydratedWishlistIds, isAuthenticated]);

  useEffect(() => {
    const syncRoute = () => {
      const next = parseAppRoute(products);
      setRoute(next.route);
      setSelectedProductId(next.productId);
      if (next.sectionId) {
        if (scrollTimerRef.current !== null) {
          window.clearTimeout(scrollTimerRef.current);
        }
        scrollTimerRef.current = window.setTimeout(() => {
          const el = document.getElementById(next.sectionId!);
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }, 60);
      } else {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    };
    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);
    return () => {
      window.removeEventListener('hashchange', syncRoute);
      window.removeEventListener('popstate', syncRoute);
    };
  }, [products]);

  const navigate = useCallback((nextRoute: PageRoute, sectionId?: string) => {
    setRoute(nextRoute);
    const targetHash =
      nextRoute === 'home' && sectionId
        ? `#${sectionId}`
        : nextRoute === 'home'
          ? '#home'
          : `#${nextRoute}`;
    const targetUrl = window.location.pathname !== '/' ? `/${targetHash}` : targetHash;
    if (window.location.pathname !== '/' || window.location.hash !== targetHash) {
      window.history.pushState(null, '', targetUrl);
    }

    if (nextRoute === 'home' && sectionId) {
      if (scrollTimerRef.current !== null) {
        window.clearTimeout(scrollTimerRef.current);
      }
      scrollTimerRef.current = window.setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const openProduct = useCallback((productId: string) => {
    setSelectedProductId(productId);
    setRoute('product');
    const targetHash = `#product/${productId}`;
    const targetUrl = window.location.pathname !== '/' ? `/${targetHash}` : targetHash;
    if (window.location.pathname !== '/' || window.location.hash !== targetHash) {
      window.history.pushState(null, '', targetUrl);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const toggleWishlist = useCallback(
    (productId: string) => {
      setWishlistIds((prev) => {
        const next = prev.includes(productId)
          ? prev.filter((id) => id !== productId)
          : [...prev, productId];
        if (isAuthenticated) {
          void api.syncWishlist(next).catch(() => {});
        }
        return next;
      });
    },
    [isAuthenticated],
  );

  const handleAuthSuccess = useCallback(
    (serverWishlistIds?: string[]) => {
      if (!serverWishlistIds) return;
      setWishlistIds((prev) => {
        const merged = Array.from(new Set([...prev, ...serverWishlistIds]));
        if (merged.length !== serverWishlistIds.length) {
          void api.syncWishlist(merged).catch(() => {});
        }
        return merged;
      });
    },
    [],
  );

  const addToBag = useCallback(
    (
      product: Product,
      options?: { color?: string; size?: string; quantity?: number },
    ) => {
      if (product.stock === 0) return;
      const color = options?.color || product.colors[0]?.name || product.subtitle;
      const firstAvailableSize =
        product.sizes.find((s) => s.available)?.label || product.defaultSize;
      const size = options?.size || firstAvailableSize;
      const quantity = Math.max(1, options?.quantity ?? 1);
      const maxAllowed =
        typeof product.stock === 'number' ? Math.min(20, product.stock) : 20;

      setCart((prev) => {
        const totalForProduct = prev
          .filter((item) => item.productId === product.id)
          .reduce((sum, item) => sum + item.quantity, 0);
        const remainingRoom = Math.max(0, maxAllowed - totalForProduct);
        if (remainingRoom <= 0) return prev;
        const addQty = Math.min(quantity, remainingRoom);

        const idx = prev.findIndex(
          (item) =>
            item.productId === product.id &&
            item.color === color &&
            item.size === size,
        );
        if (idx >= 0) {
          return prev.map((item, i) =>
            i === idx ? { ...item, quantity: item.quantity + addQty } : item,
          );
        }
        return [
          ...prev,
          {
            productId: product.id,
            name: product.name,
            color,
            size,
            price: product.price,
            quantity: addQty,
            image: product.image,
          },
        ];
      });
    },
    [],
  );

  const updateCartQuantity = useCallback(
    (productId: string, color: string, size: string, delta: number) => {
      const prod = products.find((p) => p.id === productId);
      const maxAllowed =
        prod && typeof prod.stock === 'number' ? Math.min(20, Math.max(1, prod.stock)) : 20;
      setCart((prev) =>
        prev.map((item) => {
          if (
            item.productId === productId &&
            item.color === color &&
            item.size === size
          ) {
            return {
              ...item,
              quantity: Math.min(maxAllowed, Math.max(1, item.quantity + delta)),
            };
          }
          return item;
        }),
      );
    },
    [products],
  );

  const removeCartItem = useCallback(
    (productId: string, color: string, size: string) => {
      setCart((prev) =>
        prev.filter(
          (item) =>
            !(
              item.productId === productId &&
              item.color === color &&
              item.size === size
            ),
        ),
      );
    },
    [],
  );

  const handleCompleteOrder = useCallback(
    (receipt: OrderReceipt) => {
      setLastReceipt(receipt);
      setCart([]);
      void loadProducts();
      navigate('confirmation');
    },
    [loadProducts, navigate],
  );

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart],
  );

  const wishlistProducts = useMemo(
    () => products.filter((p) => wishlistIds.includes(p.id)),
    [products, wishlistIds],
  );

  const activeProduct = useMemo(
    () => products.find((p) => p.id === selectedProductId) || products[0] || PRODUCTS[0],
    [products, selectedProductId],
  );

  const showFooter =
    route !== 'checkout' && route !== 'confirmation' && route !== 'admin';

  return (
    <div className="bg-surface text-on-surface antialiased min-h-screen flex flex-col overflow-x-hidden">
      <Navbar
        currentRoute={route}
        cartCount={cartCount}
        wishlistCount={wishlistIds.length}
        onNavigate={navigate}
        onOpenWishlist={() => setWishlistOpen(true)}
        onOpenAuth={() => setAuthModalOpen(true)}
      />

      <main className="flex-1 flex flex-col">
        {route === 'home' && (
          <HomePage
            products={products}
            wishlistIds={wishlistIds}
            onNavigate={navigate}
            onOpenProduct={openProduct}
            onToggleWishlist={toggleWishlist}
            onAddToBag={(product) => addToBag(product)}
          />
        )}

        {route === 'men' && (
          <CollectionPage
            key="men"
            products={products}
            department="men"
            wishlistIds={wishlistIds}
            onOpenProduct={openProduct}
            onToggleWishlist={toggleWishlist}
            onAddToBag={(product) => addToBag(product)}
          />
        )}

        {route === 'women' && (
          <CollectionPage
            key="women"
            products={products}
            department="women"
            wishlistIds={wishlistIds}
            onOpenProduct={openProduct}
            onToggleWishlist={toggleWishlist}
            onAddToBag={(product) => addToBag(product)}
          />
        )}

        {route === 'product' && (
          <ProductDetailsPage
            product={activeProduct}
            isWishlisted={wishlistIds.includes(activeProduct.id)}
            onNavigate={navigate}
            onToggleWishlist={toggleWishlist}
            onAddToBag={addToBag}
            onOpenSizeGuide={() => setSizeGuideOpen(true)}
          />
        )}

        {route === 'search' && (
          <SearchResultsPage
            products={products}
            wishlistIds={wishlistIds}
            onOpenProduct={openProduct}
            onToggleWishlist={toggleWishlist}
            onAddToBag={(product) => addToBag(product)}
          />
        )}

        {route === 'cart' && (
          <ShoppingCartPage
            items={cart}
            onNavigate={navigate}
            onOpenProduct={openProduct}
            onUpdateQuantity={updateCartQuantity}
            onRemoveItem={removeCartItem}
          />
        )}

        {route === 'checkout' && (
          <CheckoutPage
            items={cart}
            onNavigate={navigate}
            onOpenAuth={() => setAuthModalOpen(true)}
            onCompleteOrder={handleCompleteOrder}
          />
        )}

        {route === 'confirmation' && (
          <OrderConfirmationPage
            receipt={lastReceipt}
            onNavigate={navigate}
          />
        )}

        {route === 'account' && (
          <AccountPage
            onNavigate={navigate}
            onOpenAuth={() => setAuthModalOpen(true)}
          />
        )}

        {route === 'admin' && (
          <AdminDashboardPage
            onNavigate={navigate}
            onCatalogMutated={loadProducts}
          />
        )}

        {(route === 'privacy' || route === 'terms') && (
          <LegalPage mode={route} onNavigate={navigate} />
        )}

        {(route === 'about' || route === 'contact' || route === 'not-found') && (
          <AtelierInfoPage mode={route} onNavigate={navigate} />
        )}
      </main>

      {showFooter && (
        <Footer
          onNavigate={navigate}
          onOpenSizeGuide={() => setSizeGuideOpen(true)}
          onSelectDefaultProduct={() => openProduct(products[0]?.id || 'cashmere-belted-coat')}
          defaultProductId={products[0]?.id || 'cashmere-belted-coat'}
        />
      )}

      <WishlistDrawer
        open={wishlistOpen}
        items={wishlistProducts}
        onClose={() => setWishlistOpen(false)}
        onOpenProduct={openProduct}
        onRemoveWishlist={toggleWishlist}
        onAddToBag={(product) => addToBag(product)}
      />

      <SizeGuideModal
        open={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
      />

      <AuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onAuthSuccess={handleAuthSuccess}
      />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
