import { jsx, jsxs } from "react/jsx-runtime";
import { useEffect, useRef, useState } from "react";
import { formatCurrency } from "../data/catalog";
import { EditorialImage } from "../components/EditorialImage";
function ProductDetailsPage({
  product,
  isWishlisted,
  onNavigate,
  onToggleWishlist,
  onAddToBag,
  onOpenSizeGuide
}) {
  const resolveInitialSize = (p) => {
    const def = p.sizes.find((s) => s.label === p.defaultSize && s.available);
    return def?.label || p.sizes.find((s) => s.available)?.label || p.defaultSize;
  };
  const [selectedImage, setSelectedImage] = useState(product.gallery[0] || product.image);
  const [selectedColor, setSelectedColor] = useState(product.colors[0]?.name || product.subtitle);
  const [selectedSize, setSelectedSize] = useState(resolveInitialSize(product));
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const timerRef = useRef(null);
  const isOutOfStock = product.stock === 0;
  const maxQty = typeof product.stock === "number" ? Math.min(20, Math.max(1, product.stock)) : 20;
  useEffect(() => {
    setSelectedImage(product.gallery[0] || product.image);
    setSelectedColor(product.colors[0]?.name || product.subtitle);
    setSelectedSize(resolveInitialSize(product));
    setQuantity(1);
    setAddedFeedback(false);
  }, [product]);
  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);
  const handleAdd = () => {
    if (isOutOfStock) return;
    onAddToBag(product, {
      color: selectedColor,
      size: selectedSize,
      quantity
    });
    setAddedFeedback(true);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => setAddedFeedback(false), 1200);
  };
  return /* @__PURE__ */ jsxs("div", { className: "pb-24 lg:pb-12", children: [
    /* @__PURE__ */ jsx("div", { className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-3 sm:pt-6 sm:pb-4", children: /* @__PURE__ */ jsxs(
      "nav",
      {
        "aria-label": "Breadcrumb",
        className: "flex flex-wrap items-center gap-x-2 gap-y-1 font-label text-label-sm uppercase tracking-wider text-on-surface-variant",
        children: [
          /* @__PURE__ */ jsx(
            "a",
            {
              href: "#home",
              onClick: (e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                  e.preventDefault();
                  onNavigate("home");
                }
              },
              className: "hover:text-on-surface",
              children: "Home"
            }
          ),
          /* @__PURE__ */ jsx("span", { "aria-hidden": "true", children: "/" }),
          /* @__PURE__ */ jsx(
            "a",
            {
              href: `#${product.department}`,
              onClick: (e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                  e.preventDefault();
                  onNavigate(product.department);
                }
              },
              className: "hover:text-on-surface",
              children: product.department === "women" ? "Women's Collection" : "Men's Collection"
            }
          ),
          /* @__PURE__ */ jsx("span", { "aria-hidden": "true", children: "/" }),
          /* @__PURE__ */ jsx("span", { className: "text-on-surface truncate max-w-[200px] sm:max-w-none", children: product.name })
        ]
      }
    ) }),
    /* @__PURE__ */ jsx("section", { className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 md:py-10", children: /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start", children: [
      /* @__PURE__ */ jsxs("div", { className: "lg:col-span-7 grid grid-cols-2 gap-2.5 sm:gap-4", children: [
        /* @__PURE__ */ jsx("div", { className: "col-span-2 aspect-[3/4] bg-surface-container-low overflow-hidden", children: /* @__PURE__ */ jsx(
          EditorialImage,
          {
            src: selectedImage,
            alt: `${product.name} editorial view`,
            fallbackLabel: product.name,
            className: "w-full h-full object-cover"
          }
        ) }),
        product.gallery.map((imgUrl, index) => {
          const isSelected = selectedImage === imgUrl;
          return /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              onClick: () => setSelectedImage(imgUrl),
              "aria-label": `View angle ${index + 1}`,
              className: `aspect-[3/4] bg-surface-container-low overflow-hidden border transition-colors ${isSelected ? "border-primary" : "border-transparent hover:border-outline-variant"}`,
              children: /* @__PURE__ */ jsx(
                EditorialImage,
                {
                  src: imgUrl,
                  alt: `${product.name} detail view ${index + 1}`,
                  fallbackLabel: product.name,
                  className: "w-full h-full object-cover"
                }
              )
            },
            `${product.id}-thumb-${index}`
          );
        })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "lg:col-span-5 lg:sticky lg:top-28 flex flex-col gap-6", children: [
        /* @__PURE__ */ jsxs("div", { className: "border-b border-outline-variant pb-6", children: [
          /* @__PURE__ */ jsx("p", { className: "font-label text-label-sm uppercase tracking-widest text-secondary mb-2", children: product.collectionKicker }),
          /* @__PURE__ */ jsxs("div", { className: "flex items-start justify-between gap-4", children: [
            /* @__PURE__ */ jsx("h1", { className: "font-display text-display-md-mobile md:text-display-md text-on-surface", children: product.name }),
            /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                onClick: () => onToggleWishlist(product.id),
                "aria-label": isWishlisted ? "Remove from wishlist" : "Save to wishlist",
                "aria-pressed": isWishlisted,
                className: `w-10 h-10 rounded-full border border-outline-variant flex items-center justify-center hover:border-primary shrink-0 transition-colors ${isWishlisted ? "text-error" : "text-on-surface"}`,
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
          /* @__PURE__ */ jsx("p", { className: "font-title text-title-lg text-on-surface tabular-nums mt-3", children: formatCurrency(product.price) })
        ] }),
        /* @__PURE__ */ jsx("p", { className: "font-body text-body-lg text-on-surface-variant text-pretty", children: product.description }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsxs("p", { className: "font-label text-label-sm uppercase tracking-wider text-on-surface mb-3", children: [
            "Color:",
            " ",
            /* @__PURE__ */ jsx("span", { className: "text-on-surface-variant font-normal", children: selectedColor })
          ] }),
          /* @__PURE__ */ jsx("div", { className: "flex items-center gap-3", children: product.colors.map((color) => {
            const active = selectedColor === color.name;
            return /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                onClick: () => setSelectedColor(color.name),
                "aria-label": color.name,
                "aria-pressed": active,
                className: `w-8 h-8 rounded-full ${color.swatchClass} transition-all ${active ? "ring-2 ring-primary ring-offset-2 ring-offset-surface" : "border border-outline-variant hover:border-primary"}`
              },
              color.name
            );
          }) })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between mb-3", children: [
            /* @__PURE__ */ jsx("p", { className: "font-label text-label-sm uppercase tracking-wider text-on-surface", children: "Select Size" }),
            /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                onClick: onOpenSizeGuide,
                className: "font-body text-body-sm text-on-surface-variant underline underline-offset-4 hover:text-on-surface",
                children: "Size Guide"
              }
            )
          ] }),
          /* @__PURE__ */ jsx("div", { className: "grid grid-cols-5 gap-2", children: product.sizes.map((size) => {
            const active = selectedSize === size.label;
            if (!size.available) {
              return /* @__PURE__ */ jsx(
                "button",
                {
                  type: "button",
                  disabled: true,
                  className: "py-2.5 border border-outline-variant/50 font-label text-label-md text-on-surface-variant line-through cursor-not-allowed",
                  children: size.label
                },
                size.label
              );
            }
            return /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                onClick: () => setSelectedSize(size.label),
                "aria-pressed": active,
                className: `py-2.5 border font-label text-label-md transition-colors ${active ? "border-primary bg-primary text-on-primary" : "border-outline-variant text-on-surface hover:border-primary"}`,
                children: size.label
              },
              size.label
            );
          }) })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-2 pt-2", children: [
          typeof product.stock === "number" && product.stock > 0 && product.stock <= 5 && /* @__PURE__ */ jsxs("p", { className: "font-label text-label-sm uppercase tracking-wider text-secondary", children: [
            "Limited Availability \u2014 ",
            product.stock,
            " remaining"
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "flex flex-col sm:flex-row gap-3", children: [
            /* @__PURE__ */ jsxs("div", { className: "inline-flex items-center justify-between border border-outline-variant rounded-sm px-3 py-2.5 sm:w-32", children: [
              /* @__PURE__ */ jsx(
                "button",
                {
                  type: "button",
                  disabled: isOutOfStock || quantity <= 1,
                  onClick: () => setQuantity((q) => Math.max(1, q - 1)),
                  "aria-label": "Decrease quantity",
                  className: "text-on-surface hover:text-secondary px-1 disabled:opacity-40",
                  children: /* @__PURE__ */ jsx("span", { className: "material-symbols-outlined text-title-lg", "aria-hidden": "true", children: "remove" })
                }
              ),
              /* @__PURE__ */ jsx("span", { className: "font-body text-body-md tabular-nums", children: quantity }),
              /* @__PURE__ */ jsx(
                "button",
                {
                  type: "button",
                  disabled: isOutOfStock || quantity >= maxQty,
                  onClick: () => setQuantity((q) => Math.min(maxQty, q + 1)),
                  "aria-label": "Increase quantity",
                  className: "text-on-surface hover:text-secondary px-1 disabled:opacity-40",
                  children: /* @__PURE__ */ jsx("span", { className: "material-symbols-outlined text-title-lg", "aria-hidden": "true", children: "add" })
                }
              )
            ] }),
            /* @__PURE__ */ jsxs(
              "button",
              {
                type: "button",
                onClick: handleAdd,
                disabled: isOutOfStock,
                className: "flex-1 inline-flex items-center justify-center gap-2.5 bg-primary text-on-primary px-7 py-3.5 rounded-sm font-label text-label-md uppercase tracking-widest hover:bg-primary-container transition-colors duration-150 whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed",
                children: [
                  /* @__PURE__ */ jsx("span", { className: "material-symbols-outlined text-title-lg", "aria-hidden": "true", children: "shopping_bag" }),
                  /* @__PURE__ */ jsx("span", { children: isOutOfStock ? "Out of Stock" : addedFeedback ? "Added to Bag" : "Add to Bag" })
                ]
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "border-t border-outline-variant pt-6 flex flex-col gap-4", children: [
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("h2", { className: "font-label text-label-sm uppercase tracking-wider text-on-surface mb-1.5", children: "Composition & Care" }),
            /* @__PURE__ */ jsxs("p", { className: "font-body text-body-md text-on-surface-variant", children: [
              product.composition,
              " ",
              product.origin
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("h2", { className: "font-label text-label-sm uppercase tracking-wider text-on-surface mb-1.5", children: "Complimentary Delivery & Returns" }),
            /* @__PURE__ */ jsx("p", { className: "font-body text-body-md text-on-surface-variant", children: "Express courier delivery within 2\u20133 business days. 30-day complimentary returns." })
          ] })
        ] })
      ] })
    ] }) }),
    /* @__PURE__ */ jsxs("div", { className: "fixed bottom-0 inset-x-0 z-30 lg:hidden bg-surface/95 backdrop-blur-md border-t border-outline-variant px-4 py-3 flex items-center justify-between gap-4 shadow-lg", children: [
      /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
        /* @__PURE__ */ jsx("p", { className: "font-title text-body-md text-on-surface truncate", children: product.name }),
        /* @__PURE__ */ jsxs("p", { className: "font-body text-body-sm text-on-surface-variant tabular-nums", children: [
          formatCurrency(product.price),
          " \xB7 Size ",
          selectedSize
        ] })
      ] }),
      /* @__PURE__ */ jsx(
        "button",
        {
          type: "button",
          onClick: handleAdd,
          disabled: isOutOfStock,
          className: "bg-primary text-on-primary px-5 py-3 rounded-sm font-label text-label-sm uppercase tracking-widest hover:bg-primary-container transition-colors whitespace-nowrap shrink-0 disabled:opacity-50",
          children: isOutOfStock ? "Out of Stock" : addedFeedback ? "Added" : "Add to Bag"
        }
      )
    ] })
  ] });
}
export {
  ProductDetailsPage
};
