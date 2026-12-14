import { jsx, jsxs } from "react/jsx-runtime";
function handleAnchorClick(e, action) {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
    return;
  }
  e.preventDefault();
  action();
}
function Footer({
  onNavigate,
  onOpenSizeGuide,
  onSelectDefaultProduct,
  defaultProductId = "cashmere-belted-coat"
}) {
  return /* @__PURE__ */ jsx("footer", { className: "bg-primary text-on-primary pt-14 pb-10", children: /* @__PURE__ */ jsxs("div", { className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8", children: [
    /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10 pb-10 sm:pb-12 border-b border-on-primary/15", children: [
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("h3", { className: "font-headline text-headline-md mb-3", children: "StyleNest" }),
        /* @__PURE__ */ jsx("p", { className: "font-body text-body-md text-on-primary-container/80 max-w-xs mb-4", children: "Discover Your Style. Define Your Story. Contemporary luxury fashion crafted with enduring materials." }),
        /* @__PURE__ */ jsx(
          "a",
          {
            href: "#about",
            onClick: (e) => handleAnchorClick(e, () => onNavigate("about")),
            className: "inline-block py-1 font-label text-label-sm uppercase tracking-wider text-on-primary-container/85 underline underline-offset-4 hover:text-on-primary",
            children: "Our Atelier Story"
          }
        )
      ] }),
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("h4", { className: "font-label text-label-sm uppercase tracking-widest text-on-primary-container/70 mb-3 sm:mb-4", children: "Collections" }),
        /* @__PURE__ */ jsxs("ul", { className: "flex flex-col gap-1 sm:gap-2.5 font-body text-body-md text-on-primary-container/90", children: [
          /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(
            "a",
            {
              href: "#men",
              onClick: (e) => handleAnchorClick(e, () => onNavigate("men")),
              className: "inline-block py-1.5 sm:py-0.5 hover:text-on-primary transition-colors",
              children: "Men's Ready-to-Wear"
            }
          ) }),
          /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(
            "a",
            {
              href: "#women",
              onClick: (e) => handleAnchorClick(e, () => onNavigate("women")),
              className: "inline-block py-1.5 sm:py-0.5 hover:text-on-primary transition-colors",
              children: "Women's Ready-to-Wear"
            }
          ) }),
          /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(
            "a",
            {
              href: "#new-arrivals",
              onClick: (e) => handleAnchorClick(e, () => onNavigate("home", "new-arrivals")),
              className: "inline-block py-1.5 sm:py-0.5 hover:text-on-primary transition-colors",
              children: "New Arrivals"
            }
          ) }),
          /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(
            "a",
            {
              href: "#search",
              onClick: (e) => handleAnchorClick(e, () => onNavigate("search")),
              className: "inline-block py-1.5 sm:py-0.5 hover:text-on-primary transition-colors",
              children: "Search Archive"
            }
          ) })
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("h4", { className: "font-label text-label-sm uppercase tracking-widest text-on-primary-container/70 mb-3 sm:mb-4", children: "Client Services" }),
        /* @__PURE__ */ jsxs("ul", { className: "flex flex-col gap-1 sm:gap-2.5 font-body text-body-md text-on-primary-container/90", children: [
          /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(
            "a",
            {
              href: "#account",
              onClick: (e) => handleAnchorClick(e, () => onNavigate("account")),
              className: "inline-block py-1.5 sm:py-0.5 hover:text-on-primary transition-colors",
              children: "Account & Order Lookup"
            }
          ) }),
          /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(
            "a",
            {
              href: "#cart",
              onClick: (e) => handleAnchorClick(e, () => onNavigate("cart")),
              className: "inline-block py-1.5 sm:py-0.5 hover:text-on-primary transition-colors",
              children: "Shopping Bag"
            }
          ) }),
          /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              onClick: onOpenSizeGuide,
              className: "py-1.5 sm:py-0.5 hover:text-on-primary transition-colors text-left",
              children: "Size & Fit Guide"
            }
          ) }),
          /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(
            "a",
            {
              href: "#contact",
              onClick: (e) => handleAnchorClick(e, () => onNavigate("contact")),
              className: "inline-block py-1.5 sm:py-0.5 hover:text-on-primary transition-colors",
              children: "Contact Concierge"
            }
          ) }),
          /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(
            "a",
            {
              href: "#admin",
              onClick: (e) => handleAnchorClick(e, () => onNavigate("admin")),
              className: "inline-block py-1.5 sm:py-0.5 hover:text-on-primary transition-colors",
              children: "Atelier Admin Portal"
            }
          ) })
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("h4", { className: "font-label text-label-sm uppercase tracking-widest text-on-primary-container/70 mb-3 sm:mb-4", children: "Flagship Atelier" }),
        /* @__PURE__ */ jsxs("p", { className: "font-body text-body-md text-on-primary-container/90", children: [
          "142 Mercer Street",
          /* @__PURE__ */ jsx("br", {}),
          "New York, NY 10012",
          /* @__PURE__ */ jsx("br", {}),
          /* @__PURE__ */ jsx(
            "a",
            {
              href: "mailto:concierge@stylenest.com",
              className: "hover:text-on-primary underline underline-offset-4",
              children: "concierge@stylenest.com"
            }
          )
        ] }),
        /* @__PURE__ */ jsx(
          "a",
          {
            href: `#product/${defaultProductId}`,
            onClick: (e) => handleAnchorClick(e, onSelectDefaultProduct),
            className: "inline-block mt-3 py-1.5 font-label text-label-sm uppercase tracking-wider text-on-primary-container/80 underline underline-offset-4 hover:text-on-primary",
            children: "Featured Atelier Piece"
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 font-body text-body-sm text-on-primary-container/70 text-center sm:text-left", children: [
      /* @__PURE__ */ jsx("p", { children: "\xA9 2026 StyleNest. All rights reserved." }),
      /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-6", children: [
        /* @__PURE__ */ jsx(
          "a",
          {
            href: "#privacy",
            onClick: (e) => handleAnchorClick(e, () => onNavigate("privacy")),
            className: "py-1.5 hover:text-on-primary transition-colors",
            children: "Privacy Policy"
          }
        ),
        /* @__PURE__ */ jsx(
          "a",
          {
            href: "#terms",
            onClick: (e) => handleAnchorClick(e, () => onNavigate("terms")),
            className: "py-1.5 hover:text-on-primary transition-colors",
            children: "Terms of Service"
          }
        )
      ] })
    ] })
  ] }) });
}
export {
  Footer
};
