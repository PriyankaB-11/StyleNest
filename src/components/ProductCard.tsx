import { type MouseEvent, useEffect, useRef, useState } from 'react';
import { formatCurrency } from '../data/catalog';
import { Product } from '../types/store';
import { EditorialImage } from './EditorialImage';

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  showDepartment?: boolean;
  cardSurfaceClass?: string;
  onOpenProduct: (productId: string) => void;
  onToggleWishlist: (productId: string) => void;
  onAddToBag: (product: Product) => void;
}

export function ProductCard({
  product,
  isWishlisted,
  showDepartment = false,
  cardSurfaceClass = 'bg-surface',
  onOpenProduct,
  onToggleWishlist,
  onAddToBag,
}: ProductCardProps) {
  const [justAdded, setJustAdded] = useState(false);
  const timerRef = useRef<number | null>(null);
  const isOutOfStock = product.stock === 0;

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleAdd = () => {
    if (isOutOfStock) return;
    onAddToBag(product);
    setJustAdded(true);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => setJustAdded(false), 1200);
  };

  const handleOpen = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    onOpenProduct(product.id);
  };

  const productHref = `#product/${product.id}`;

  return (
    <article
      className={`group flex flex-col justify-between h-full ${cardSurfaceClass}`}
    >
      <div>
        <div className="relative aspect-[3/4] w-full overflow-hidden bg-surface-container-low mb-2.5 sm:mb-3.5">
          <a
            href={productHref}
            onClick={handleOpen}
            aria-label={`View ${product.name}`}
            className="block w-full h-full text-left"
          >
            <EditorialImage
              src={product.image}
              alt={product.name}
              fallbackLabel={product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-450 ease-[cubic-bezier(0.22,1,0.36,1)]"
            />
          </a>

          <button
            type="button"
            onClick={() => onToggleWishlist(product.id)}
            aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
            aria-pressed={isWishlisted}
            className={`absolute top-2 right-2 sm:top-3 sm:right-3 w-11 h-11 sm:w-10 sm:h-10 rounded-full bg-surface-container-lowest/90 flex items-center justify-center hover:bg-surface-container-lowest transition-colors duration-150 ${
              isWishlisted ? 'text-error' : 'text-on-surface'
            }`}
          >
            <span
              className="material-symbols-outlined text-title-lg"
              style={{ fontVariationSettings: isWishlisted ? "'FILL' 1" : "'FILL' 0" }}
              aria-hidden="true"
            >
              favorite
            </span>
          </button>
        </div>

        <header className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-1 sm:gap-3">
          <div className="min-w-0">
            <a
              href={productHref}
              onClick={handleOpen}
              className="text-left hover:underline block w-full"
            >
              <h3 className="font-title text-body-md sm:text-title-md text-on-surface line-clamp-2 sm:line-clamp-none">
                {product.name}
              </h3>
            </a>
            <p className="font-body text-body-sm text-on-surface-variant truncate">
              {showDepartment
                ? `${product.department === 'women' ? 'Women' : 'Men'} · ${product.subtitle}`
                : product.subtitle}
            </p>
          </div>
          <span className="font-body text-body-md text-on-surface tabular-nums shrink-0 font-medium sm:font-normal">
            {formatCurrency(product.price)}
          </span>
        </header>
      </div>

      <footer className="mt-3 sm:mt-4 pt-2.5 sm:pt-3 border-t border-outline-variant/60">
        <button
          type="button"
          onClick={handleAdd}
          disabled={isOutOfStock}
          className="w-full min-h-[44px] py-2.5 px-2 bg-transparent border border-outline-variant text-on-surface font-label text-label-sm uppercase tracking-wider sm:tracking-widest hover:bg-primary hover:text-on-primary hover:border-primary transition-colors duration-150 whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-on-surface disabled:hover:border-outline-variant"
        >
          <span>
            {isOutOfStock ? 'Out of Stock' : justAdded ? 'Added to Bag' : 'Add to Bag'}
          </span>
        </button>
      </footer>
    </article>
  );
}
