import { useMemo, useState } from 'react';
import { Department, Product } from '../types/store';
import { ProductCard } from '../components/ProductCard';

interface CollectionPageProps {
  products: Product[];
  department: Department;
  wishlistIds: string[];
  onOpenProduct: (productId: string) => void;
  onToggleWishlist: (productId: string) => void;
  onAddToBag: (product: Product) => void;
}

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'newest';
type PriceRange = 'all' | 'under-400' | '400-600' | 'over-600';

const DEPARTMENT_CONFIG: Record<
  Department,
  {
    kicker: string;
    title: string;
    description: string;
    filters: { key: string; label: string }[];
  }
> = {
  men: {
    kicker: 'Menswear / Autumn — Winter',
    title: "Men's Collection",
    description:
      'Precision tailoring, architectural outerwear, and fine-gauge merino knitwear designed for effortless versatility.',
    filters: [
      { key: 'all', label: 'All Pieces' },
      { key: 'outerwear', label: 'Outerwear' },
      { key: 'tailoring', label: 'Tailoring' },
      { key: 'knitwear', label: 'Knitwear' },
      { key: 'accessories', label: 'Footwear & Leather' },
    ],
  },
  women: {
    kicker: 'Womenswear / Autumn — Winter',
    title: "Women's Collection",
    description:
      'Fluid mulberry silk, double-faced cashmere coats, and sculptural knitwear in warm ivory and muted beige tones.',
    filters: [
      { key: 'all', label: 'All Pieces' },
      { key: 'outerwear', label: 'Outerwear' },
      { key: 'dresses', label: 'Dresses & Silk' },
      { key: 'knitwear', label: 'Knitwear' },
      { key: 'accessories', label: 'Leather Goods' },
    ],
  },
};

export function CollectionPage({
  products,
  department,
  wishlistIds,
  onOpenProduct,
  onToggleWishlist,
  onAddToBag,
}: CollectionPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [priceRange, setPriceRange] = useState<PriceRange>('all');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const config = DEPARTMENT_CONFIG[department];

  const items = useMemo(() => {
    const deptItems = products.filter((p) => {
      if (p.department !== department) return false;
      if (selectedCategory !== 'all' && p.category !== selectedCategory) return false;
      if (priceRange === 'under-400' && p.price >= 400) return false;
      if (priceRange === '400-600' && (p.price < 400 || p.price > 600)) return false;
      if (priceRange === 'over-600' && p.price <= 600) return false;
      return true;
    });

    const sorted = [...deptItems];
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'newest') {
      sorted.sort((a, b) => Number(Boolean(b.isNewArrival)) - Number(Boolean(a.isNewArrival)));
    }
    return sorted;
  }, [products, department, selectedCategory, priceRange, sortBy]);

  return (
    <div>
      {/* Collection Header */}
      <section className="border-b border-outline-variant bg-surface-container-low py-10 md:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="font-label text-label-sm uppercase tracking-widest text-secondary mb-2">
              {config.kicker}
            </p>
            <h1 className="font-display text-display-md-mobile md:text-display-md text-on-surface mb-3">
              {config.title}
            </h1>
            <p className="font-body text-body-lg text-on-surface-variant text-pretty">
              {config.description}
            </p>
          </div>
          <p className="font-label text-label-md text-on-surface-variant tabular-nums">
            Showing {items.length} {items.length === 1 ? 'Piece' : 'Pieces'}
          </p>
        </div>
      </section>

      {/* Category Filters, Price Range & Sort Bar */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-5 sm:pb-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-outline-variant/60 pb-5 sm:pb-6">
          <div
            className="flex flex-nowrap sm:flex-wrap items-center gap-2 sm:gap-2.5 overflow-x-auto pb-1 sm:pb-0 -mx-4 px-4 sm:mx-0 sm:px-0"
            role="group"
            aria-label="Category filters"
          >
            {config.filters.map((filter) => {
              const active = selectedCategory === filter.key;
              return (
                <button
                  key={filter.key}
                  type="button"
                  onClick={() => setSelectedCategory(filter.key)}
                  aria-pressed={active}
                  className={`min-h-[42px] px-4 sm:px-5 py-2 rounded-full font-label text-label-sm uppercase tracking-wider transition-colors duration-150 whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-primary text-on-primary'
                      : 'bg-transparent text-on-surface border border-outline-variant hover:border-primary'
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3">
            <div className="flex items-center gap-2">
              <label
                htmlFor="price-filter-select"
                className="font-label text-label-sm uppercase tracking-wider text-on-surface-variant shrink-0"
              >
                Price:
              </label>
              <select
                id="price-filter-select"
                value={priceRange}
                onChange={(e) => setPriceRange(e.target.value as PriceRange)}
                className="min-h-[40px] bg-surface-container-lowest border border-outline-variant rounded-sm py-2 pl-3 pr-8 font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
              >
                <option value="all">All Prices</option>
                <option value="under-400">Under $400</option>
                <option value="400-600">$400 – $600</option>
                <option value="over-600">Over $600</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <label
                htmlFor="sort-select"
                className="font-label text-label-sm uppercase tracking-wider text-on-surface-variant shrink-0"
              >
                Sort:
              </label>
              <select
                id="sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="min-h-[40px] bg-surface-container-lowest border border-outline-variant rounded-sm py-2 pl-3 pr-8 font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
              >
                <option value="featured">Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="newest">Newest Arrivals</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* Product Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 sm:pb-20">
        {items.length === 0 ? (
          <div className="py-16 text-center bg-surface-container-low border border-outline-variant/60">
            <p className="font-headline text-headline-sm text-on-surface mb-2">
              No Pieces Match This Selection
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('all');
                setPriceRange('all');
              }}
              className="mt-4 bg-primary text-on-primary px-6 py-2.5 rounded-sm font-label text-label-sm uppercase tracking-widest"
            >
              View All Pieces
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-3.5 gap-y-6 sm:gap-8 items-stretch">
            {items.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isWishlisted={wishlistIds.includes(product.id)}
                onOpenProduct={onOpenProduct}
                onToggleWishlist={onToggleWishlist}
                onAddToBag={onAddToBag}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
