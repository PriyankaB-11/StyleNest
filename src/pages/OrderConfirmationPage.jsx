import { jsx, jsxs } from "react/jsx-runtime";
import { formatCurrency } from "../data/catalog";
import { EditorialImage } from "../components/EditorialImage";
function OrderConfirmationPage({
  receipt,
  onNavigate
}) {
  if (!receipt) {
    return /* @__PURE__ */ jsxs("div", { className: "max-w-2xl mx-auto w-full px-4 sm:px-6 py-16 md:py-24 text-center", children: [
      /* @__PURE__ */ jsx("p", { className: "font-label text-label-sm uppercase tracking-widest text-secondary mb-2", children: "Order Confirmation" }),
      /* @__PURE__ */ jsx("h1", { className: "font-display text-display-md-mobile md:text-display-md text-on-surface mb-4", children: "No Recent Order Receipt" }),
      /* @__PURE__ */ jsx("p", { className: "font-body text-body-lg text-on-surface-variant text-pretty mb-8", children: "Complete a purchase to view your atelier order dossier here, or inspect an existing shipment from your account portal." }),
      /* @__PURE__ */ jsxs("div", { className: "flex flex-col sm:flex-row items-center justify-center gap-4", children: [
        /* @__PURE__ */ jsx(
          "a",
          {
            href: "#account",
            onClick: (e) => {
              if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                e.preventDefault();
                onNavigate("account");
              }
            },
            className: "inline-flex items-center justify-center bg-primary text-on-primary px-8 py-3.5 rounded-sm font-label text-label-md uppercase tracking-widest hover:bg-primary-container transition-colors whitespace-nowrap",
            children: "Track an Order"
          }
        ),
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
            className: "inline-flex items-center justify-center bg-transparent text-on-surface border border-primary px-8 py-3.5 rounded-sm font-label text-label-md uppercase tracking-widest hover:bg-surface-container-low transition-colors whitespace-nowrap",
            children: "Explore Collections"
          }
        )
      ] })
    ] });
  }
  return /* @__PURE__ */ jsxs("div", { className: "max-w-3xl mx-auto w-full px-4 sm:px-6 py-12 md:py-20", children: [
    /* @__PURE__ */ jsxs("div", { className: "text-center mb-12", children: [
      /* @__PURE__ */ jsx("div", { className: "w-12 h-12 rounded-full bg-success/10 text-success inline-flex items-center justify-center mb-5", children: /* @__PURE__ */ jsx("span", { className: "material-symbols-outlined text-headline-sm", "aria-hidden": "true", children: "check" }) }),
      /* @__PURE__ */ jsx("p", { className: "font-label text-label-sm uppercase tracking-widest text-secondary mb-2", children: "Order Confirmed" }),
      /* @__PURE__ */ jsxs("h1", { className: "font-display text-display-md-mobile md:text-display-md text-on-surface mb-4", children: [
        "Thank You, ",
        receipt.shipping.firstName
      ] }),
      /* @__PURE__ */ jsxs("p", { className: "font-body text-body-lg text-on-surface-variant text-pretty max-w-lg mx-auto", children: [
        "Your order",
        " ",
        /* @__PURE__ */ jsx("span", { className: "font-mono text-mono-md text-on-surface", children: receipt.orderNumber }),
        " ",
        "has been received. A confirmation and tracking dossier have been sent to",
        " ",
        /* @__PURE__ */ jsx("span", { className: "text-on-surface", children: receipt.shipping.email }),
        "."
      ] })
    ] }),
    /* @__PURE__ */ jsxs("section", { className: "bg-surface-container-low border border-outline-variant/60 p-6 sm:p-10 mb-10", children: [
      /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-6 pb-8 border-b border-outline-variant", children: [
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("h2", { className: "font-label text-label-sm uppercase tracking-wider text-secondary mb-2", children: "Shipping Destination" }),
          /* @__PURE__ */ jsxs("p", { className: "font-body text-body-md text-on-surface", children: [
            receipt.shipping.firstName,
            " ",
            receipt.shipping.lastName,
            /* @__PURE__ */ jsx("br", {}),
            receipt.shipping.street,
            /* @__PURE__ */ jsx("br", {}),
            receipt.shipping.city,
            ", ",
            receipt.shipping.state,
            " ",
            receipt.shipping.postalCode
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("h2", { className: "font-label text-label-sm uppercase tracking-wider text-secondary mb-2", children: "Estimated Delivery" }),
          /* @__PURE__ */ jsxs("p", { className: "font-body text-body-md text-on-surface", children: [
            "Express Atelier Courier",
            /* @__PURE__ */ jsx("br", {}),
            receipt.estimatedDelivery
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsx("div", { className: "py-6 flex flex-col gap-5 border-b border-outline-variant", children: receipt.items.map((item) => /* @__PURE__ */ jsxs(
        "div",
        {
          className: "flex items-center gap-4",
          children: [
            /* @__PURE__ */ jsx("div", { className: "w-16 h-20 bg-surface-container shrink-0 overflow-hidden", children: /* @__PURE__ */ jsx(
              EditorialImage,
              {
                src: item.image,
                alt: item.name,
                fallbackLabel: item.name,
                className: "w-full h-full object-cover"
              }
            ) }),
            /* @__PURE__ */ jsxs("div", { className: "flex-1 flex justify-between gap-4", children: [
              /* @__PURE__ */ jsxs("div", { children: [
                /* @__PURE__ */ jsx("p", { className: "font-title text-title-md text-on-surface", children: item.name }),
                /* @__PURE__ */ jsxs("p", { className: "font-body text-body-sm text-on-surface-variant", children: [
                  item.color,
                  " \xB7 Size ",
                  item.size,
                  " \xB7 Qty ",
                  item.quantity
                ] })
              ] }),
              /* @__PURE__ */ jsx("p", { className: "font-body text-body-md text-on-surface tabular-nums", children: formatCurrency(item.price * item.quantity) })
            ] })
          ]
        },
        `${item.productId}-${item.color}-${item.size}`
      )) }),
      /* @__PURE__ */ jsxs("div", { className: "pt-6 flex flex-col gap-2.5 font-body text-body-md", children: [
        /* @__PURE__ */ jsxs("div", { className: "flex justify-between", children: [
          /* @__PURE__ */ jsx("span", { className: "text-on-surface-variant", children: "Subtotal" }),
          /* @__PURE__ */ jsx("span", { className: "text-on-surface tabular-nums", children: formatCurrency(receipt.subtotal) })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "flex justify-between", children: [
          /* @__PURE__ */ jsx("span", { className: "text-on-surface-variant", children: "Express Shipping" }),
          receipt.shippingFee === 0 ? /* @__PURE__ */ jsx("span", { className: "text-success font-medium", children: "Complimentary" }) : /* @__PURE__ */ jsx("span", { className: "text-on-surface tabular-nums", children: formatCurrency(receipt.shippingFee) })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "flex justify-between items-baseline pt-3 border-t border-outline-variant/60", children: [
          /* @__PURE__ */ jsx("span", { className: "font-title text-title-md text-on-surface", children: "Total Paid" }),
          /* @__PURE__ */ jsx("span", { className: "font-headline text-headline-md text-on-surface tabular-nums", children: formatCurrency(receipt.total) })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "flex flex-col sm:flex-row items-center justify-center gap-4", children: [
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
          className: "inline-flex items-center justify-center bg-primary text-on-primary px-8 py-3.5 rounded-sm font-label text-label-md uppercase tracking-widest hover:bg-primary-container transition-colors duration-150 whitespace-nowrap",
          children: "Continue Shopping"
        }
      ),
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
          className: "inline-flex items-center justify-center bg-transparent text-on-surface border border-primary px-8 py-3.5 rounded-sm font-label text-label-md uppercase tracking-widest hover:bg-surface-container-low transition-colors duration-150 whitespace-nowrap",
          children: "Explore New Arrivals"
        }
      )
    ] })
  ] });
}
export {
  OrderConfirmationPage
};
