import { jsx, jsxs } from "react/jsx-runtime";
import { useMemo, useState } from "react";
import { ProductCard } from "../components/ProductCard";
const DEPARTMENT_CONFIG = {
  men: {
    kicker: "Menswear / Autumn \u2014 Winter",
    title: "Men's Collection",
    description: "Precision tailoring, architectural outerwear, and fine-gauge merino knitwear designed for effortless versatility.",
    filters: [
      { key: "all", label: "All Pieces" },
      { key: "outerwear", label: "Outerwear" },
      { key: "tailoring", label: "Tailoring" },
      { key: "knitwear", label: "Knitwear" },
      { key: "accessories", label: "Footwear & Leather" }
    ]
  },
  women: {
    kicker: "Womenswear / Autumn \u2014 Winter",
    title: "Women's Collection",
    description: "Fluid mulberry silk, double-faced cashmere coats, and sculptural knitwear in warm ivory and muted beige tones.",
    filters: [
      { key: "all", label: "All Pieces" },
      { key: "outerwear", label: "Outerwear" },
      { key: "dresses", label: "Dresses & Silk" },
      { key: "knitwear", label: "Knitwear" },
      { key: "accessories", label: "Leather Goods" }
    ]
  }
};
function CollectionPage({
  products,
  department,
  wishlistIds,
  onOpenProduct,
  onToggleWishlist,
  onAddToBag
}) {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [priceRange, setPriceRange] = useState("all");
  const [sortBy, setSortBy] = useState("featured");
  const config = DEPARTMENT_CONFIG[department];
  const items = useMemo(() => {
    const deptItems = products.filter((p) => {
      if (p.department !== department) return false;
      if (selectedCategory !== "all" && p.category !== selectedCategory) return false;
      if (priceRange === "under-400" && p.price >= 400) return false;
      if (priceRange === "400-600" && (p.price < 400 || p.price > 600)) return false;
      if (priceRange === "over-600" && p.price <= 600) return false;
      return true;
    });
    const sorted = [...deptItems];
    if (sortBy === "price-asc") {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === "price-desc") {
      sorted.sort((a, b) => b.price - a.price);
    } else if (sortBy === "newest") {
      sorted.sort((a, b) => Number(Boolean(b.isNewArrival)) - Number(Boolean(a.isNewArrival)));
    }
    return sorted;
  }, [products, department, selectedCategory, priceRange, sortBy]);
  return /* @__PURE__ */ jsxs("div", { children: [
    /* @__PURE__ */ jsx("section", { className: "border-b border-outline-variant bg-surface-container-low py-10 md:py-16", children: /* @__PURE__ */ jsxs("div", { className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-end justify-between gap-6", children: [
      /* @__PURE__ */ jsxs("div", { className: "max-w-2xl", children: [
        /* @__PURE__ */ jsx("p", { className: "font-label text-label-sm uppercase tracking-widest text-secondary mb-2", children: config.kicker }),
        /* @__PURE__ */ jsx("h1", { className: "font-display text-display-md-mobile md:text-display-md text-on-surface mb-3", children: config.title }),
        /* @__PURE__ */ jsx("p", { className: "font-body text-body-lg text-on-surface-variant text-pretty", children: config.description })
      ] }),
      /* @__PURE__ */ jsxs("p", { className: "font-label text-label-md text-on-surface-variant tabular-nums", children: [
        "Showing ",
        items.length,
        " ",
        items.length === 1 ? "Piece" : "Pieces"
      ] })
    ] }) }),
    /* @__PURE__ */ jsx("section", { className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-5 sm:pb-6", children: /* @__PURE__ */ jsxs("div", { className: "flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-outline-variant/60 pb-5 sm:pb-6", children: [
      /* @__PURE__ */ jsx(
        "div",
        {
          className: "flex flex-nowrap sm:flex-wrap items-center gap-2 sm:gap-2.5 overflow-x-auto pb-1 sm:pb-0 -mx-4 px-4 sm:mx-0 sm:px-0",
          role: "group",
          "aria-label": "Category filters",
          children: config.filters.map((filter) => {
            const active = selectedCategory === filter.key;
            return /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                onClick: () => setSelectedCategory(filter.key),
                "aria-pressed": active,
                className: `min-h-[42px] px-4 sm:px-5 py-2 rounded-full font-label text-label-sm uppercase tracking-wider transition-colors duration-150 whitespace-nowrap shrink-0 ${active ? "bg-primary text-on-primary" : "bg-transparent text-on-surface border border-outline-variant hover:border-primary"}`,
                children: filter.label
              },
              filter.key
            );
          })
        }
      ),
      /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center justify-between sm:justify-end gap-3", children: [
        /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ jsx(
            "label",
            {
              htmlFor: "price-filter-select",
              className: "font-label text-label-sm uppercase tracking-wider text-on-surface-variant shrink-0",
              children: "Price:"
            }
          ),
          /* @__PURE__ */ jsxs(
            "select",
            {
              id: "price-filter-select",
              value: priceRange,
              onChange: (e) => setPriceRange(e.target.value),
              className: "min-h-[40px] bg-surface-container-lowest border border-outline-variant rounded-sm py-2 pl-3 pr-8 font-body text-body-md text-on-surface focus:border-primary focus:outline-none",
              children: [
                /* @__PURE__ */ jsx("option", { value: "all", children: "All Prices" }),
                /* @__PURE__ */ jsx("option", { value: "under-400", children: "Under $400" }),
                /* @__PURE__ */ jsx("option", { value: "400-600", children: "$400 \u2013 $600" }),
                /* @__PURE__ */ jsx("option", { value: "over-600", children: "Over $600" })
              ]
            }
          )
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ jsx(
            "label",
            {
              htmlFor: "sort-select",
              className: "font-label text-label-sm uppercase tracking-wider text-on-surface-variant shrink-0",
              children: "Sort:"
            }
          ),
          /* @__PURE__ */ jsxs(
            "select",
            {
              id: "sort-select",
              value: sortBy,
              onChange: (e) => setSortBy(e.target.value),
              className: "min-h-[40px] bg-surface-container-lowest border border-outline-variant rounded-sm py-2 pl-3 pr-8 font-body text-body-md text-on-surface focus:border-primary focus:outline-none",
              children: [
                /* @__PURE__ */ jsx("option", { value: "featured", children: "Featured" }),
                /* @__PURE__ */ jsx("option", { value: "price-asc", children: "Price: Low to High" }),
                /* @__PURE__ */ jsx("option", { value: "price-desc", children: "Price: High to Low" }),
                /* @__PURE__ */ jsx("option", { value: "newest", children: "Newest Arrivals" })
              ]
            }
          )
        ] })
      ] })
    ] }) }),
    /* @__PURE__ */ jsx("section", { className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 sm:pb-20", children: items.length === 0 ? /* @__PURE__ */ jsxs("div", { className: "py-16 text-center bg-surface-container-low border border-outline-variant/60", children: [
      /* @__PURE__ */ jsx("p", { className: "font-headline text-headline-sm text-on-surface mb-2", children: "No Pieces Match This Selection" }),
      /* @__PURE__ */ jsx(
        "button",
        {
          type: "button",
          onClick: () => {
            setSelectedCategory("all");
            setPriceRange("all");
          },
          className: "mt-4 bg-primary text-on-primary px-6 py-2.5 rounded-sm font-label text-label-sm uppercase tracking-widest",
          children: "View All Pieces"
        }
      )
    ] }) : /* @__PURE__ */ jsx("div", { className: "grid grid-cols-2 lg:grid-cols-3 gap-x-3.5 gap-y-6 sm:gap-8 items-stretch", children: items.map((product) => /* @__PURE__ */ jsx(
      ProductCard,
      {
        product,
        isWishlisted: wishlistIds.includes(product.id),
        onOpenProduct,
        onToggleWishlist,
        onAddToBag
      },
      product.id
    )) }) })
  ] });
}
export {
  CollectionPage
};
