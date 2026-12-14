import { jsx, jsxs } from "react/jsx-runtime";
import { useEffect, useRef, useState } from "react";
import { formatCurrency } from "../data/catalog";
import { EditorialImage } from "./EditorialImage";
function ProductCard({
  product,
  isWishlisted,
  showDepartment = false,
  cardSurfaceClass = "bg-surface",
  onOpenProduct,
  onToggleWishlist,
  onAddToBag
}) {
  const [justAdded, setJustAdded] = useState(false);
  const timerRef = useRef(null);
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
  const handleOpen = (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    onOpenProduct(product.id);
  };
  const productHref = `#product/${product.id}`;
  return /* @__PURE__ */ jsxs(
    "article",
    {
      className: `group flex flex-col justify-between h-full ${cardSurfaceClass}`,
      children: [
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsxs("div", { className: "relative aspect-[3/4] w-full overflow-hidden bg-surface-container-low mb-2.5 sm:mb-3.5", children: [
            /* @__PURE__ */ jsx(
              "a",
              {
                href: productHref,
                onClick: handleOpen,
                "aria-label": `View ${product.name}`,
                className: "block w-full h-full text-left",
                children: /* @__PURE__ */ jsx(
                  EditorialImage,
                  {
                    src: product.image,
                    alt: product.name,
                    fallbackLabel: product.name,
                    className: "w-full h-full object-cover group-hover:scale-105 transition-transform duration-450 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  }
                )
              }
            ),
            /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                onClick: () => onToggleWishlist(product.id),
                "aria-label": isWishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`,
                "aria-pressed": isWishlisted,
                className: `absolute top-2 right-2 sm:top-3 sm:right-3 w-11 h-11 sm:w-10 sm:h-10 rounded-full bg-surface-container-lowest/90 flex items-center justify-center hover:bg-surface-container-lowest transition-colors duration-150 ${isWishlisted ? "text-error" : "text-on-surface"}`,
                children: /* @__PURE__ */ jsx(
                  "span",
                  {
                    className: "material-symbols-outlined text-title-lg",
                    style: { fontVariationSettings: isWishlisted ? "'FILL' 1" : "'FILL' 0" },
                    "aria-hidden": "true",
                    children: "favorite"
                  }
                )
              }
            )
          ] }),
          /* @__PURE__ */ jsxs("header", { className: "flex flex-col sm:flex-row sm:items-start sm:justify-between gap-1 sm:gap-3", children: [
            /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
              /* @__PURE__ */ jsx(
                "a",
                {
                  href: productHref,
                  onClick: handleOpen,
                  className: "text-left hover:underline block w-full",
                  children: /* @__PURE__ */ jsx("h3", { className: "font-title text-body-md sm:text-title-md text-on-surface line-clamp-2 sm:line-clamp-none", children: product.name })
                }
              ),
              /* @__PURE__ */ jsx("p", { className: "font-body text-body-sm text-on-surface-variant truncate", children: showDepartment ? `${product.department === "women" ? "Women" : "Men"} \xB7 ${product.subtitle}` : product.subtitle })
            ] }),
            /* @__PURE__ */ jsx("span", { className: "font-body text-body-md text-on-surface tabular-nums shrink-0 font-medium sm:font-normal", children: formatCurrency(product.price) })
          ] })
        ] }),
        /* @__PURE__ */ jsx("footer", { className: "mt-3 sm:mt-4 pt-2.5 sm:pt-3 border-t border-outline-variant/60", children: /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            onClick: handleAdd,
            disabled: isOutOfStock,
            className: "w-full min-h-[44px] py-2.5 px-2 bg-transparent border border-outline-variant text-on-surface font-label text-label-sm uppercase tracking-wider sm:tracking-widest hover:bg-primary hover:text-on-primary hover:border-primary transition-colors duration-150 whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-on-surface disabled:hover:border-outline-variant",
            children: /* @__PURE__ */ jsx("span", { children: isOutOfStock ? "Out of Stock" : justAdded ? "Added to Bag" : "Add to Bag" })
          }
        ) })
      ]
    }
  );
}
export {
  ProductCard
};
