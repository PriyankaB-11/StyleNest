import { jsx, jsxs } from "react/jsx-runtime";
import { useAuth } from "../context/AuthContext";
import { formatCurrency } from "../data/catalog";
import { EditorialImage } from "../components/EditorialImage";
function ShoppingCartPage({
  items,
  onNavigate,
  onOpenProduct,
  onUpdateQuantity,
  onRemoveItem
}) {
  const { isAuthenticated } = useAuth();
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const qualifiesFreeShipping = subtotal >= 250 || subtotal === 0;
  const shippingFee = qualifiesFreeShipping ? 0 : 25;
  const total = subtotal + shippingFee;
  return /* @__PURE__ */ jsxs("div", { className: "max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 md:py-16", children: [
    /* @__PURE__ */ jsxs("div", { className: "border-b border-outline-variant pb-6 mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4", children: [
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("p", { className: "font-label text-label-sm uppercase tracking-widest text-secondary mb-2", children: "Your Selection" }),
        /* @__PURE__ */ jsx("h1", { className: "font-display text-display-md-mobile md:text-display-md text-on-surface", children: "Shopping Bag" })
      ] }),
      /* @__PURE__ */ jsx(
        "a",
        {
          href: "#women",
          onClick: (e) => {
            if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
              e.preventDefault();
              onNavigate("women");
            }
          },
          className: "font-label text-label-md uppercase tracking-wider text-on-surface underline underline-offset-4 hover:text-secondary self-start sm:self-auto",
          children: "Continue Shopping"
        }
      )
    ] }),
    items.length === 0 ? /* @__PURE__ */ jsxs("div", { className: "bg-surface-container-low border border-outline-variant/60 py-16 px-6 text-center max-w-2xl mx-auto", children: [
      /* @__PURE__ */ jsx("h2", { className: "font-headline text-headline-md text-on-surface mb-3", children: "Your Shopping Bag is Empty" }),
      /* @__PURE__ */ jsx("p", { className: "font-body text-body-lg text-on-surface-variant mb-8", children: "Explore our Autumn / Winter Atelier collections in tailored wool, cashmere, and mulberry silk." }),
      /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center justify-center gap-4", children: [
        /* @__PURE__ */ jsx(
          "a",
          {
            href: "#women",
            onClick: (e) => {
              if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                e.preventDefault();
                onNavigate("women");
              }
            },
            className: "inline-flex items-center justify-center bg-primary text-on-primary px-7 py-3.5 rounded-sm font-label text-label-md uppercase tracking-widest hover:bg-primary-container transition-colors",
            children: "Shop Women"
          }
        ),
        /* @__PURE__ */ jsx(
          "a",
          {
            href: "#men",
            onClick: (e) => {
              if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                e.preventDefault();
                onNavigate("men");
              }
            },
            className: "inline-flex items-center justify-center border border-primary text-on-surface px-7 py-3.5 rounded-sm font-label text-label-md uppercase tracking-widest hover:bg-surface-container transition-colors",
            children: "Shop Men"
          }
        )
      ] })
    ] }) : /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start", children: [
      /* @__PURE__ */ jsx("div", { className: "lg:col-span-8 flex flex-col divide-y divide-outline-variant border-b border-outline-variant", children: items.map((item) => /* @__PURE__ */ jsxs(
        "article",
        {
          className: "py-5 sm:py-6 flex flex-row gap-4 sm:gap-6",
          children: [
            /* @__PURE__ */ jsx(
              "a",
              {
                href: `#product/${item.productId}`,
                onClick: (e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                    e.preventDefault();
                    onOpenProduct(item.productId);
                  }
                },
                className: "w-24 sm:w-32 aspect-[3/4] bg-surface-container-low shrink-0 overflow-hidden block",
                children: /* @__PURE__ */ jsx(
                  EditorialImage,
                  {
                    src: item.image,
                    alt: item.name,
                    fallbackLabel: item.name,
                    className: "w-full h-full object-cover"
                  }
                )
              }
            ),
            /* @__PURE__ */ jsxs("div", { className: "flex-1 min-w-0 flex flex-col justify-between gap-4", children: [
              /* @__PURE__ */ jsxs("div", { className: "flex flex-col sm:flex-row sm:items-start sm:justify-between gap-1.5 sm:gap-4", children: [
                /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
                  /* @__PURE__ */ jsx(
                    "a",
                    {
                      href: `#product/${item.productId}`,
                      onClick: (e) => {
                        if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                          e.preventDefault();
                          onOpenProduct(item.productId);
                        }
                      },
                      className: "inline-block text-left hover:underline",
                      children: /* @__PURE__ */ jsx("h2", { className: "font-headline text-headline-sm text-on-surface", children: item.name })
                    }
                  ),
                  /* @__PURE__ */ jsxs("p", { className: "font-body text-body-sm sm:text-body-md text-on-surface-variant mt-0.5 sm:mt-1", children: [
                    item.color,
                    " \xB7 Size ",
                    item.size
                  ] })
                ] }),
                /* @__PURE__ */ jsx("p", { className: "font-body text-body-md sm:text-body-lg text-on-surface tabular-nums shrink-0 font-medium sm:font-normal", children: formatCurrency(item.price * item.quantity) })
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-3", children: [
                /* @__PURE__ */ jsxs("div", { className: "inline-flex items-center border border-outline-variant rounded-sm px-1 py-0.5 gap-2", children: [
                  /* @__PURE__ */ jsx(
                    "button",
                    {
                      type: "button",
                      onClick: () => onUpdateQuantity(item.productId, item.color, item.size, -1),
                      "aria-label": `Decrease quantity for ${item.name}`,
                      className: "w-9 h-9 inline-flex items-center justify-center text-on-surface hover:text-secondary",
                      children: /* @__PURE__ */ jsx("span", { className: "material-symbols-outlined text-title-md", "aria-hidden": "true", children: "remove" })
                    }
                  ),
                  /* @__PURE__ */ jsx("span", { className: "font-body text-body-md tabular-nums min-w-[1.25rem] text-center", children: item.quantity }),
                  /* @__PURE__ */ jsx(
                    "button",
                    {
                      type: "button",
                      onClick: () => onUpdateQuantity(item.productId, item.color, item.size, 1),
                      "aria-label": `Increase quantity for ${item.name}`,
                      className: "w-9 h-9 inline-flex items-center justify-center text-on-surface hover:text-secondary",
                      children: /* @__PURE__ */ jsx("span", { className: "material-symbols-outlined text-title-md", "aria-hidden": "true", children: "add" })
                    }
                  )
                ] }),
                /* @__PURE__ */ jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => onRemoveItem(item.productId, item.color, item.size),
                    className: "py-2 font-label text-label-sm uppercase tracking-wider text-on-surface-variant hover:text-error underline underline-offset-4",
                    children: "Remove"
                  }
                )
              ] })
            ] })
          ]
        },
        `${item.productId}-${item.color}-${item.size}`
      )) }),
      /* @__PURE__ */ jsxs("aside", { className: "lg:col-span-4 bg-surface-container-low p-6 sm:p-8 border border-outline-variant/60", children: [
        /* @__PURE__ */ jsx("h2", { className: "font-headline text-headline-md text-on-surface mb-6 pb-4 border-b border-outline-variant", children: "Order Summary" }),
        /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-3.5 font-body text-body-md mb-6", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex justify-between", children: [
            /* @__PURE__ */ jsx("span", { className: "text-on-surface-variant", children: "Subtotal" }),
            /* @__PURE__ */ jsx("span", { className: "text-on-surface tabular-nums", children: formatCurrency(subtotal) })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "flex justify-between", children: [
            /* @__PURE__ */ jsx("span", { className: "text-on-surface-variant", children: "Express Shipping" }),
            qualifiesFreeShipping ? /* @__PURE__ */ jsx("span", { className: "text-success font-medium", children: "Complimentary" }) : /* @__PURE__ */ jsx("span", { className: "text-on-surface tabular-nums", children: formatCurrency(shippingFee) })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "flex justify-between", children: [
            /* @__PURE__ */ jsx("span", { className: "text-on-surface-variant", children: "Estimated Tax" }),
            /* @__PURE__ */ jsx("span", { className: "text-on-surface tabular-nums", children: "Calculated at checkout" })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "border-t border-outline-variant pt-4 mb-6 flex justify-between items-baseline", children: [
          /* @__PURE__ */ jsx("span", { className: "font-title text-title-md text-on-surface", children: "Estimated Total" }),
          /* @__PURE__ */ jsx("span", { className: "font-headline text-headline-md text-on-surface tabular-nums", children: formatCurrency(total) })
        ] }),
        /* @__PURE__ */ jsx(
          "a",
          {
            href: "#checkout",
            onClick: (e) => {
              if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                e.preventDefault();
                onNavigate("checkout");
              }
            },
            className: "w-full inline-flex items-center justify-center bg-primary text-on-primary px-7 py-3.5 rounded-sm font-label text-label-md uppercase tracking-widest hover:bg-primary-container transition-colors duration-150 whitespace-nowrap",
            children: isAuthenticated ? "Proceed to Checkout" : "Sign Up / Sign In to Checkout"
          }
        ),
        /* @__PURE__ */ jsx("p", { className: "font-body text-body-sm text-on-surface-variant text-center mt-4", children: isAuthenticated ? "Complimentary gift packaging and 30-day returns included." : "Account registration is required before placing an order." })
      ] })
    ] })
  ] });
}
export {
  ShoppingCartPage
};
