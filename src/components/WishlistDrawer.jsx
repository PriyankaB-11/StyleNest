import { jsx, jsxs } from "react/jsx-runtime";
import { formatCurrency } from "../data/catalog";
import { EditorialImage } from "./EditorialImage";
function WishlistDrawer({
  open,
  items,
  onClose,
  onOpenProduct,
  onRemoveWishlist,
  onAddToBag
}) {
  if (!open) return null;
  return /* @__PURE__ */ jsx(
    "div",
    {
      className: "fixed inset-0 z-50 flex justify-end bg-primary/50",
      role: "dialog",
      "aria-modal": "true",
      "aria-label": "Saved Wishlist",
      onClick: onClose,
      children: /* @__PURE__ */ jsxs(
        "div",
        {
          className: "w-full max-w-md bg-surface h-full flex flex-col border-l border-outline-variant shadow-2xl",
          onClick: (e) => e.stopPropagation(),
          children: [
            /* @__PURE__ */ jsxs("div", { className: "px-6 py-5 border-b border-outline-variant flex items-center justify-between", children: [
              /* @__PURE__ */ jsxs("div", { children: [
                /* @__PURE__ */ jsx("p", { className: "font-label text-label-sm uppercase tracking-widest text-secondary", children: "Saved Selection" }),
                /* @__PURE__ */ jsxs("h2", { className: "font-headline text-headline-md text-on-surface", children: [
                  "Wishlist (",
                  items.length,
                  ")"
                ] })
              ] }),
              /* @__PURE__ */ jsx(
                "button",
                {
                  type: "button",
                  onClick: onClose,
                  "aria-label": "Close wishlist",
                  className: "w-10 h-10 inline-flex items-center justify-center text-on-surface hover:text-secondary",
                  children: /* @__PURE__ */ jsx("span", { className: "material-symbols-outlined text-title-lg", "aria-hidden": "true", children: "close" })
                }
              )
            ] }),
            /* @__PURE__ */ jsx("div", { className: "flex-1 overflow-y-auto px-6 py-6", children: items.length === 0 ? /* @__PURE__ */ jsxs("div", { className: "py-16 text-center", children: [
              /* @__PURE__ */ jsx("p", { className: "font-headline text-headline-sm text-on-surface mb-2", children: "Your Wishlist is Empty" }),
              /* @__PURE__ */ jsx("p", { className: "font-body text-body-md text-on-surface-variant mb-6", children: "Select the heart icon on any piece to curate your personal edit." }),
              /* @__PURE__ */ jsx(
                "button",
                {
                  type: "button",
                  onClick: onClose,
                  className: "inline-flex items-center justify-center bg-primary text-on-primary px-6 py-3 rounded-sm font-label text-label-md uppercase tracking-widest hover:bg-primary-container transition-colors",
                  children: "Continue Exploring"
                }
              )
            ] }) : /* @__PURE__ */ jsx("div", { className: "flex flex-col divide-y divide-outline-variant", children: items.map((item) => /* @__PURE__ */ jsxs("div", { className: "py-5 flex gap-4", children: [
              /* @__PURE__ */ jsx(
                "a",
                {
                  href: `#product/${item.id}`,
                  onClick: (e) => {
                    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                      e.preventDefault();
                      onClose();
                      onOpenProduct(item.id);
                    }
                  },
                  className: "w-20 aspect-[3/4] bg-surface-container-low shrink-0 overflow-hidden block",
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
              /* @__PURE__ */ jsxs("div", { className: "flex-1 flex flex-col justify-between", children: [
                /* @__PURE__ */ jsxs("div", { className: "flex items-start justify-between gap-2", children: [
                  /* @__PURE__ */ jsxs("div", { children: [
                    /* @__PURE__ */ jsx(
                      "a",
                      {
                        href: `#product/${item.id}`,
                        onClick: (e) => {
                          if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                            e.preventDefault();
                            onClose();
                            onOpenProduct(item.id);
                          }
                        },
                        className: "inline-block text-left hover:underline",
                        children: /* @__PURE__ */ jsx("h3", { className: "font-title text-title-md text-on-surface", children: item.name })
                      }
                    ),
                    /* @__PURE__ */ jsx("p", { className: "font-body text-body-sm text-on-surface-variant", children: item.subtitle })
                  ] }),
                  /* @__PURE__ */ jsx("span", { className: "font-body text-body-md text-on-surface tabular-nums", children: formatCurrency(item.price) })
                ] }),
                /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-3 pt-3", children: [
                  /* @__PURE__ */ jsx(
                    "button",
                    {
                      type: "button",
                      onClick: () => onAddToBag(item),
                      className: "px-4 py-2 bg-primary text-on-primary rounded-sm font-label text-label-sm uppercase tracking-wider hover:bg-primary-container transition-colors",
                      children: "Add to Bag"
                    }
                  ),
                  /* @__PURE__ */ jsx(
                    "button",
                    {
                      type: "button",
                      onClick: () => onRemoveWishlist(item.id),
                      className: "font-label text-label-sm uppercase tracking-wider text-on-surface-variant hover:text-error underline underline-offset-4",
                      children: "Remove"
                    }
                  )
                ] })
              ] })
            ] }, item.id)) }) })
          ]
        }
      )
    }
  );
}
export {
  WishlistDrawer
};
