import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { useMemo, useState } from "react";
import { ProductCard } from "../components/ProductCard";
function SearchResultsPage({
  products,
  wishlistIds,
  onOpenProduct,
  onToggleWishlist,
  onAddToBag
}) {
  const [inputValue, setInputValue] = useState("");
  const [activeQuery, setActiveQuery] = useState("");
  const [deptFilter, setDeptFilter] = useState("all");
  const [priceRange, setPriceRange] = useState("all");
  const matches = useMemo(() => {
    const q = activeQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (deptFilter !== "all" && p.department !== deptFilter) return false;
      if (priceRange === "under-400" && p.price >= 400) return false;
      if (priceRange === "400-600" && (p.price < 400 || p.price > 600)) return false;
      if (priceRange === "over-600" && p.price <= 600) return false;
      if (!q) return true;
      return p.name.toLowerCase().includes(q) || p.subtitle.toLowerCase().includes(q) || p.categoryLabel.toLowerCase().includes(q) || p.description.toLowerCase().includes(q) || p.composition.toLowerCase().includes(q) || p.collectionKicker.toLowerCase().includes(q);
    });
  }, [products, activeQuery, deptFilter, priceRange]);
  const handleSubmit = (e) => {
    e.preventDefault();
    setActiveQuery(inputValue.trim());
  };
  return /* @__PURE__ */ jsxs("div", { children: [
    /* @__PURE__ */ jsx("section", { className: "border-b border-outline-variant bg-surface-container-low py-10 md:py-14", children: /* @__PURE__ */ jsxs("div", { className: "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8", children: [
      /* @__PURE__ */ jsx("p", { className: "font-label text-label-sm uppercase tracking-widest text-secondary mb-2 text-center", children: "Archive & Collection Search" }),
      /* @__PURE__ */ jsx("h1", { className: "font-display text-display-md-mobile md:text-display-md text-on-surface text-center mb-6", children: "Search the Archive" }),
      /* @__PURE__ */ jsxs(
        "form",
        {
          onSubmit: handleSubmit,
          role: "search",
          className: "flex items-center w-full border-b border-primary bg-transparent py-3 gap-3 mb-4",
          children: [
            /* @__PURE__ */ jsx(
              "input",
              {
                type: "search",
                value: inputValue,
                onChange: (e) => {
                  setInputValue(e.target.value);
                  setActiveQuery(e.target.value);
                },
                "aria-label": "Search StyleNest",
                placeholder: "Search coats, tailoring, silk, knitwear...",
                className: "flex-1 min-w-0 bg-transparent border-none p-0 font-headline text-headline-sm sm:text-headline-md md:text-headline-lg text-on-surface placeholder:text-outline focus:outline-none"
              }
            ),
            /* @__PURE__ */ jsx(
              "button",
              {
                type: "submit",
                "aria-label": "Submit search",
                className: "w-11 h-11 inline-flex items-center justify-center text-on-surface hover:text-secondary transition-colors duration-150",
                children: /* @__PURE__ */ jsx("span", { className: "material-symbols-outlined text-headline-sm", "aria-hidden": "true", children: "search" })
              }
            )
          ]
        }
      ),
      /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center justify-between gap-4", children: [
        /* @__PURE__ */ jsxs("p", { className: "font-body text-body-md text-on-surface-variant", children: [
          "Showing",
          " ",
          /* @__PURE__ */ jsx("span", { className: "text-on-surface font-medium tabular-nums", children: matches.length }),
          " ",
          matches.length === 1 ? "result" : "results",
          activeQuery.trim() ? /* @__PURE__ */ jsxs(Fragment, { children: [
            " ",
            "for \u201C",
            /* @__PURE__ */ jsx("span", { className: "text-on-surface", children: activeQuery.trim() }),
            "\u201D"
          ] }) : " across all collections"
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center gap-2.5", children: [
          ["all", "women", "men"].map((dept) => {
            const active = deptFilter === dept;
            const label = dept === "all" ? "All" : dept === "women" ? "Women" : "Men";
            return /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                onClick: () => setDeptFilter(dept),
                "aria-pressed": active,
                className: `min-h-[40px] px-4 py-1.5 rounded-full font-label text-label-sm uppercase tracking-wider transition-colors ${active ? "bg-primary text-on-primary" : "border border-outline-variant text-on-surface hover:border-primary"}`,
                children: label
              },
              dept
            );
          }),
          /* @__PURE__ */ jsxs(
            "select",
            {
              "aria-label": "Filter by price range",
              value: priceRange,
              onChange: (e) => setPriceRange(e.target.value),
              className: "min-h-[40px] bg-surface-container-lowest border border-outline-variant rounded-sm py-1.5 pl-3 pr-7 font-body text-body-sm text-on-surface focus:border-primary focus:outline-none",
              children: [
                /* @__PURE__ */ jsx("option", { value: "all", children: "All Prices" }),
                /* @__PURE__ */ jsx("option", { value: "under-400", children: "Under $400" }),
                /* @__PURE__ */ jsx("option", { value: "400-600", children: "$400 \u2013 $600" }),
                /* @__PURE__ */ jsx("option", { value: "over-600", children: "Over $600" })
              ]
            }
          )
        ] })
      ] })
    ] }) }),
    /* @__PURE__ */ jsx("section", { className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16", children: matches.length === 0 ? /* @__PURE__ */ jsxs("div", { className: "py-16 text-center bg-surface-container-low border border-outline-variant/60 max-w-xl mx-auto px-6", children: [
      /* @__PURE__ */ jsx("h2", { className: "font-headline text-headline-md text-on-surface mb-2", children: "No Pieces Found" }),
      /* @__PURE__ */ jsx("p", { className: "font-body text-body-md text-on-surface-variant mb-6", children: "Try searching for \u201CCashmere\u201D, \u201CWool\u201D, \u201CSilk\u201D, or \u201CBlazer\u201D." }),
      /* @__PURE__ */ jsx(
        "button",
        {
          type: "button",
          onClick: () => {
            setInputValue("");
            setActiveQuery("");
            setDeptFilter("all");
            setPriceRange("all");
          },
          className: "bg-primary text-on-primary px-6 py-3 rounded-sm font-label text-label-sm uppercase tracking-widest hover:bg-primary-container transition-colors",
          children: "Show All Pieces"
        }
      )
    ] }) : /* @__PURE__ */ jsx("div", { className: "grid grid-cols-2 lg:grid-cols-4 gap-x-3.5 gap-y-6 sm:gap-6 md:gap-8 items-stretch", children: matches.map((product) => /* @__PURE__ */ jsx(
      ProductCard,
      {
        product,
        isWishlisted: wishlistIds.includes(product.id),
        showDepartment: true,
        onOpenProduct,
        onToggleWishlist,
        onAddToBag
      },
      product.id
    )) }) })
  ] });
}
export {
  SearchResultsPage
};
