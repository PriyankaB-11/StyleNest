import { useCallback, useEffect, useMemo, useState } from 'react';
import { INITIAL_CART_ITEMS, PRODUCTS } from './data/catalog';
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

const DEFAULT_RECEIPT: OrderReceipt = {
  orderNumber: '#SN-2026-8492',
  dateLabel: 'November 24, 2026',
  estimatedDelivery: 'November 27 – November 28, 2026',
  shipping: {
    email: 'claire.dubois@atelier.com',
    firstName: 'Claire',
    lastName: 'Dubois',
    street: '418 Broome Street, Apt 4B',
    city: 'New York',
    state: 'NY',
    postalCode: '10013',
  },
  items: INITIAL_CART_ITEMS,
  subtotal: 1175,
  shippingFee: 0,
  total: 1175,
};

function parseHashRoute(catalog: Product[]): { route: PageRoute; productId: string } {
  const defaultId = catalog[0]?.id || PRODUCTS[0].id;
  const hash = window.location.hash.replace(/^#/, '');
  if (!hash || hash === 'home') return { route: 'home', productId: defaultId };
  if (hash === 'men') return { route: 'men', productId: defaultId };
  if (hash === 'women') return { route: 'women', productId: defaultId };
  if (hash === 'search') return { route: 'search', productId: defaultId };
  if (hash === 'cart') return { route: 'cart', productId: defaultId };
  if (hash === 'checkout') return { route: 'checkout', productId: defaultId };
  if (hash === 'confirmation') return { route: 'confirmation', productId: defaultId };
  if (hash === 'account') return { route: 'account', productId: defaultId };
  if (hash === 'admin') return { route: 'admin', productId: defaultId };
  if (hash.startsWith('product/')) {
    const id = hash.slice('product/'.length);
    const exists = catalog.some((p) => p.id === id);
    return { route: 'product', productId: exists ? id : defaultId };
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
  const { isAuthenticated } = useAuth();
  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const initial = parseHashRoute(PRODUCTS);
  const [route, setRoute] = useState<PageRoute>(initial.route);
  const [selectedProductId, setSelectedProductId] = useState<string>(initial.productId);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);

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
    return INITIAL_CART_ITEMS;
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

  const [lastReceipt, setLastReceipt] = useState<OrderReceipt>(() => {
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
    return DEFAULT_RECEIPT;
  });

  const loadProducts = useCallback(async () => {
    try {
      const res = await api.fetchProducts();
      if (Array.isArray(res.products) && res.products.length > 0) {
        setProducts(res.products);
        const hash = window.location.hash.replace(/^#/, '');
        if (hash.startsWith('product/')) {
          const id = hash.slice('product/'.length);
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
      window.localStorage.setItem('stylenest_receipt_v1', JSON.stringify(lastReceipt));
    } catch {
      // ignore
    }
  }, [lastReceipt]);

  useEffect(() => {
    const onHashChange = () => {
      const next = parseHashRoute(products);
      setRoute(next.route);
      setSelectedProductId(next.productId);
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [products]);

  const navigate = useCallback((nextRoute: PageRoute, sectionId?: string) => {
    setRoute(nextRoute);
    const nextHash = nextRoute === 'home' ? '#home' : `#${nextRoute}`;
    if (window.location.hash !== nextHash) {
      window.history.pushState(null, '', nextHash);
    }

    if (nextRoute === 'home' && sectionId) {
      window.setTimeout(() => {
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
    const nextHash = `#product/${productId}`;
    if (window.location.hash !== nextHash) {
      window.history.pushState(null, '', nextHash);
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
      const color = options?.color || product.colors[0]?.name || product.subtitle;
      const size = options?.size || product.defaultSize;
      const quantity = options?.quantity ?? 1;

      setCart((prev) => {
        const idx = prev.findIndex(
          (item) =>
            item.productId === product.id &&
            item.color === color &&
            item.size === size,
        );
        if (idx >= 0) {
          return prev.map((item, i) =>
            i === idx ? { ...item, quantity: item.quantity + quantity } : item,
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
            quantity,
            image: product.image,
          },
        ];
      });
    },
    [],
  );

  const updateCartQuantity = useCallback(
    (productId: string, color: string, size: string, delta: number) => {
      setCart((prev) =>
        prev.map((item) => {
          if (
            item.productId === productId &&
            item.color === color &&
            item.size === size
          ) {
            return { ...item, quantity: Math.max(1, item.quantity + delta) };
          }
          return item;
        }),
      );
    },
    [],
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
      </main>

      {showFooter && (
        <Footer
          onNavigate={navigate}
          onOpenSizeGuide={() => setSizeGuideOpen(true)}
          onSelectDefaultProduct={() => openProduct(products[0]?.id || 'cashmere-belted-coat')}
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
