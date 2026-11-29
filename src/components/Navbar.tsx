import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { PageRoute } from '../types/store';

interface NavbarProps {
  currentRoute: PageRoute;
  cartCount: number;
  wishlistCount: number;
  onNavigate: (route: PageRoute, sectionId?: string) => void;
  onOpenWishlist: () => void;
  onOpenAuth: () => void;
}

function BrandLogo({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="StyleNest Home"
      className="inline-flex items-center gap-2.5 text-on-surface hover:text-secondary transition-colors whitespace-nowrap shrink-0 group"
    >
      <svg
        width="30"
        height="30"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="w-7 h-7 md:w-8 md:h-8 shrink-0 text-primary group-hover:text-secondary transition-colors"
      >
        <rect
          x="1.5"
          y="1.5"
          width="29"
          height="29"
          rx="1.5"
          stroke="currentColor"
          strokeWidth="1.25"
        />
        <path
          d="M19.5 10.5C19.5 8.85 18.05 7.75 16 7.75C13.75 7.75 12.25 9.05 12.25 10.95C12.25 13.2 14.5 14.05 16.65 14.9C18.95 15.8 20.25 16.95 20.25 19.35C20.25 21.65 18.35 23.25 15.75 23.25C13.35 23.25 11.75 21.85 11.5 19.8"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <line
          x1="8"
          y1="26"
          x2="24"
          y2="26"
          stroke="currentColor"
          strokeWidth="0.9"
          strokeOpacity="0.5"
        />
      </svg>
      <span className="font-headline text-headline-md md:text-headline-lg tracking-tight leading-none">
        StyleNest
      </span>
    </button>
  );
}

export function Navbar({
  currentRoute,
  cartCount,
  wishlistCount,
  onNavigate,
  onOpenWishlist,
  onOpenAuth,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, isAuthenticated, isAdmin } = useAuth();

  if (currentRoute === 'checkout') {
    return (
      <header className="sticky top-0 z-40 bg-surface border-b border-outline-variant">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 md:h-20 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 sm:gap-6">
            <BrandLogo onClick={() => onNavigate('home')} />
            <button
              type="button"
              onClick={() => onNavigate('cart')}
              className="inline-flex items-center gap-1.5 font-label text-label-sm uppercase tracking-wider text-on-surface-variant hover:text-on-surface transition-colors whitespace-nowrap shrink-0 border-l border-outline-variant pl-4 sm:pl-6"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                arrow_back
              </span>
              <span className="hidden sm:inline">Back to Bag</span>
            </button>
          </div>

          <div className="inline-flex items-center gap-1.5 text-on-surface-variant font-label text-label-sm uppercase tracking-wider whitespace-nowrap shrink-0">
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              lock
            </span>
            <span className="hidden sm:inline">Secure Checkout</span>
          </div>
        </div>
      </header>
    );
  }

  if (currentRoute === 'confirmation') {
    return (
      <header className="bg-surface border-b border-outline-variant">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 md:h-20 flex items-center justify-between">
          <BrandLogo onClick={() => onNavigate('home')} />
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="font-label text-label-sm uppercase tracking-wider text-on-surface-variant hover:text-on-surface"
          >
            Return to Storefront
          </button>
        </div>
      </header>
    );
  }

  const navLinkClass = (active: boolean) =>
    `font-label text-label-md uppercase tracking-wider transition-colors duration-150 whitespace-nowrap shrink-0 ${
      active
        ? 'text-on-surface underline underline-offset-4'
        : 'text-on-surface hover:text-secondary'
    }`;

  const firstName = user?.name ? user.name.split(' ')[0] : 'Account';

  return (
    <>
      <div className="bg-primary text-on-primary py-2 sm:py-2.5 px-4 text-center">
        <p className="font-label text-label-sm uppercase tracking-widest">
          <span className="sm:hidden">Complimentary Shipping Over $250</span>
          <span className="hidden sm:inline">
            Complimentary Express Shipping on Orders Over $250 — Autumn / Winter Atelier Now Live
          </span>
        </p>
      </div>

      <header className="sticky top-0 z-40 bg-surface/95 backdrop-blur-sm border-b border-outline-variant">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 md:h-20 flex items-center justify-between gap-2 sm:gap-4">
          {/* Top-Left Brand Logo */}
          <div className="flex items-center shrink-0">
            <BrandLogo
              onClick={() => {
                setMobileMenuOpen(false);
                onNavigate('home');
              }}
            />
          </div>

          {/* Centered Desktop Primary Navigation */}
          <nav aria-label="Primary" className="hidden md:flex items-center gap-7">
            <button
              type="button"
              onClick={() => onNavigate('men')}
              className={navLinkClass(currentRoute === 'men')}
            >
              Men
            </button>
            <button
              type="button"
              onClick={() => onNavigate('women')}
              className={navLinkClass(currentRoute === 'women')}
            >
              Women
            </button>
            <button
              type="button"
              onClick={() => onNavigate('home', 'new-arrivals')}
              className={navLinkClass(false)}
            >
              New Arrivals
            </button>
            <button
              type="button"
              onClick={() => onNavigate('home', 'collections')}
              className={navLinkClass(false)}
            >
              Collections
            </button>
          </nav>

          {/* Top-Right Utilities & Mobile Menu Trigger */}
          <div className="flex items-center gap-1 sm:gap-5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onNavigate('search');
              }}
              aria-label="Search collections"
              className={`inline-flex items-center justify-center min-w-[40px] min-h-[40px] sm:min-w-0 sm:min-h-0 gap-1.5 transition-colors duration-150 whitespace-nowrap shrink-0 ${
                currentRoute === 'search'
                  ? 'text-on-surface underline underline-offset-4'
                  : 'text-on-surface hover:text-secondary'
              }`}
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                search
              </span>
              <span className="hidden lg:inline font-label text-label-md uppercase tracking-wider">
                Search
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (isAuthenticated) {
                  onNavigate('account');
                } else {
                  onOpenAuth();
                }
              }}
              aria-label={isAuthenticated ? 'Client Account' : 'Sign In'}
              className={`hidden sm:inline-flex items-center gap-1.5 transition-colors duration-150 whitespace-nowrap shrink-0 ${
                currentRoute === 'account'
                  ? 'text-on-surface underline underline-offset-4'
                  : 'text-on-surface hover:text-secondary'
              }`}
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                person
              </span>
              <span className="hidden lg:inline font-label text-label-md uppercase tracking-wider max-w-[90px] truncate">
                {isAuthenticated ? firstName : 'Sign In'}
              </span>
            </button>

            {isAdmin && (
              <button
                type="button"
                onClick={() => onNavigate('admin')}
                className={`hidden md:inline-flex items-center gap-1 font-label text-label-md uppercase tracking-wider transition-colors whitespace-nowrap shrink-0 ${
                  currentRoute === 'admin'
                    ? 'text-on-surface underline underline-offset-4'
                    : 'text-secondary hover:text-on-surface'
                }`}
              >
                Admin
              </button>
            )}

            <button
              type="button"
              onClick={onOpenWishlist}
              aria-label={`Saved wishlist (${wishlistCount} items)`}
              className="hidden sm:inline-flex items-center gap-1 text-on-surface hover:text-secondary transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              <span
                className="material-symbols-outlined text-title-lg"
                style={{ fontVariationSettings: wishlistCount > 0 ? "'FILL' 1" : "'FILL' 0" }}
                aria-hidden="true"
              >
                favorite
              </span>
              {wishlistCount > 0 && (
                <span className="font-label text-label-sm tabular-nums text-secondary">
                  ({wishlistCount})
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onNavigate('cart');
              }}
              aria-label={`Shopping Bag (${cartCount} items)`}
              className={`inline-flex items-center justify-center min-h-[40px] px-1.5 sm:px-0 sm:min-h-0 gap-1.5 transition-colors duration-150 whitespace-nowrap shrink-0 ${
                currentRoute === 'cart'
                  ? 'text-on-surface underline underline-offset-4'
                  : 'text-on-surface hover:text-secondary'
              }`}
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                shopping_bag
              </span>
              <span className="font-label text-label-sm sm:text-label-md uppercase tracking-wider tabular-nums">
                <span className="sm:hidden">({cartCount})</span>
                <span className="hidden sm:inline">Bag ({cartCount})</span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 text-on-surface hover:text-secondary"
            >
              <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                {mobileMenuOpen ? 'close' : 'menu'}
              </span>
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-outline-variant bg-surface px-4 py-5 shadow-xl max-h-[calc(100vh-4rem)] overflow-y-auto">
            <nav aria-label="Mobile Navigation" className="flex flex-col divide-y divide-outline-variant/50">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onNavigate('men');
                }}
                className={`flex items-center justify-between text-left font-label text-label-lg uppercase tracking-wider py-3.5 ${
                  currentRoute === 'men' ? 'text-secondary font-medium' : 'text-on-surface'
                }`}
              >
                <span>Men&apos;s Collection</span>
                <span className="material-symbols-outlined text-title-md text-outline" aria-hidden="true">
                  chevron_right
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onNavigate('women');
                }}
                className={`flex items-center justify-between text-left font-label text-label-lg uppercase tracking-wider py-3.5 ${
                  currentRoute === 'women' ? 'text-secondary font-medium' : 'text-on-surface'
                }`}
              >
                <span>Women&apos;s Collection</span>
                <span className="material-symbols-outlined text-title-md text-outline" aria-hidden="true">
                  chevron_right
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onNavigate('home', 'new-arrivals');
                }}
                className="flex items-center justify-between text-left font-label text-label-lg uppercase tracking-wider py-3.5 text-on-surface"
              >
                <span>New Arrivals</span>
                <span className="material-symbols-outlined text-title-md text-outline" aria-hidden="true">
                  chevron_right
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onNavigate('home', 'collections');
                }}
                className="flex items-center justify-between text-left font-label text-label-lg uppercase tracking-wider py-3.5 text-on-surface"
              >
                <span>Collections</span>
                <span className="material-symbols-outlined text-title-md text-outline" aria-hidden="true">
                  chevron_right
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onNavigate('search');
                }}
                className="flex items-center justify-between text-left font-label text-label-lg uppercase tracking-wider py-3.5 text-on-surface"
              >
                <span>Search Archive</span>
                <span className="material-symbols-outlined text-title-md text-outline" aria-hidden="true">
                  search
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  if (isAuthenticated) {
                    onNavigate('account');
                  } else {
                    onOpenAuth();
                  }
                }}
                className="flex items-center justify-between text-left font-label text-label-lg uppercase tracking-wider py-3.5 text-on-surface"
              >
                <span>{isAuthenticated ? `Account (${firstName})` : 'Sign In / Register'}</span>
                <span className="material-symbols-outlined text-title-md text-outline" aria-hidden="true">
                  person
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenWishlist();
                }}
                className="flex items-center justify-between text-left font-label text-label-lg uppercase tracking-wider py-3.5 text-on-surface"
              >
                <span>Saved Wishlist ({wishlistCount})</span>
                <span className="material-symbols-outlined text-title-md text-outline" aria-hidden="true">
                  favorite
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onNavigate('admin');
                }}
                className="flex items-center justify-between text-left font-label text-label-lg uppercase tracking-wider py-3.5 text-secondary"
              >
                <span>Admin Dashboard</span>
                <span className="material-symbols-outlined text-title-md text-secondary" aria-hidden="true">
                  admin_panel_settings
                </span>
              </button>
            </nav>
          </div>
        )}
      </header>
    </>
  );
}
