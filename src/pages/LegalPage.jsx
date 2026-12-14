import { jsx, jsxs } from "react/jsx-runtime";
function LegalPage({ mode, onNavigate }) {
  const isPrivacy = mode === "privacy";
  const handleLink = (e, route) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigate(route);
  };
  return /* @__PURE__ */ jsxs("div", { className: "max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12 md:py-16", children: [
    /* @__PURE__ */ jsxs("div", { className: "border-b border-outline-variant pb-6 mb-10", children: [
      /* @__PURE__ */ jsx("p", { className: "font-label text-label-sm uppercase tracking-widest text-secondary mb-2", children: "StyleNest Atelier Legal" }),
      /* @__PURE__ */ jsx("h1", { className: "font-display text-display-md-mobile md:text-display-md text-on-surface mb-3", children: isPrivacy ? "Privacy Policy" : "Terms of Service" }),
      /* @__PURE__ */ jsx("p", { className: "font-body text-body-md text-on-surface-variant", children: "Effective Date: November 2026 \xB7 142 Mercer Street, New York, NY 10012" })
    ] }),
    isPrivacy ? /* @__PURE__ */ jsxs("article", { className: "flex flex-col gap-8 font-body text-body-lg text-on-surface-variant leading-relaxed", children: [
      /* @__PURE__ */ jsxs("section", { children: [
        /* @__PURE__ */ jsx("h2", { className: "font-headline text-headline-sm text-on-surface mb-2", children: "1. Information We Collect" }),
        /* @__PURE__ */ jsx("p", { children: "When you register an account, subscribe to seasonal lookbooks, or place an order with StyleNest, we collect only the details necessary to fulfill your order and maintain your client profile: your name, email address, delivery address, and order history." })
      ] }),
      /* @__PURE__ */ jsxs("section", { children: [
        /* @__PURE__ */ jsx("h2", { className: "font-headline text-headline-sm text-on-surface mb-2", children: "2. Authentication & Session Security" }),
        /* @__PURE__ */ jsx("p", { children: "Client passwords are salted and hashed server-side before storage. Authenticated sessions rely on signed HTTP-only cookies so your credentials and session tokens remain inaccessible to browser scripts." })
      ] }),
      /* @__PURE__ */ jsxs("section", { children: [
        /* @__PURE__ */ jsx("h2", { className: "font-headline text-headline-sm text-on-surface mb-2", children: "3. How We Use Your Data" }),
        /* @__PURE__ */ jsx("p", { children: "We use your contact and shipping information exclusively to confirm purchases, dispatch express courier shipments, support order tracking inquiries, and send editorial dispatches if you subscribe to our Private Client List. We never sell or rent personal client data." })
      ] }),
      /* @__PURE__ */ jsxs("section", { children: [
        /* @__PURE__ */ jsx("h2", { className: "font-headline text-headline-sm text-on-surface mb-2", children: "4. Your Rights & Contact" }),
        /* @__PURE__ */ jsxs("p", { children: [
          "You may review your order history from your client account or request account updates and deletion by writing to",
          " ",
          /* @__PURE__ */ jsx(
            "a",
            {
              href: "mailto:concierge@stylenest.com",
              className: "text-on-surface underline underline-offset-4 hover:text-secondary",
              children: "concierge@stylenest.com"
            }
          ),
          "."
        ] })
      ] })
    ] }) : /* @__PURE__ */ jsxs("article", { className: "flex flex-col gap-8 font-body text-body-lg text-on-surface-variant leading-relaxed", children: [
      /* @__PURE__ */ jsxs("section", { children: [
        /* @__PURE__ */ jsx("h2", { className: "font-headline text-headline-sm text-on-surface mb-2", children: "1. Storefront & Client Accounts" }),
        /* @__PURE__ */ jsx("p", { children: "By accessing StyleNest, you agree to provide accurate contact and delivery details when registering an account or completing checkout. Account credentials are personal and should not be shared with third parties." })
      ] }),
      /* @__PURE__ */ jsxs("section", { children: [
        /* @__PURE__ */ jsx("h2", { className: "font-headline text-headline-sm text-on-surface mb-2", children: "2. Pricing, Availability & Orders" }),
        /* @__PURE__ */ jsx("p", { children: "All garment prices are displayed in US dollars and verified server-side at checkout. Piece availability is updated dynamically with each confirmed order. Express courier shipping is complimentary on orders of $250.00 or more, and $25.00 otherwise." })
      ] }),
      /* @__PURE__ */ jsxs("section", { children: [
        /* @__PURE__ */ jsx("h2", { className: "font-headline text-headline-sm text-on-surface mb-2", children: "3. Complimentary Returns & Exchanges" }),
        /* @__PURE__ */ jsx("p", { children: "Unworn garments with original atelier tags attached may be returned within 30 days of delivery. Contact our client concierge for a prepaid courier label and exchange assistance." })
      ] }),
      /* @__PURE__ */ jsxs("section", { children: [
        /* @__PURE__ */ jsx("h2", { className: "font-headline text-headline-sm text-on-surface mb-2", children: "4. Intellectual Property" }),
        /* @__PURE__ */ jsx("p", { children: "All garment photography, editorial copy, and brand marks appearing on StyleNest belong to StyleNest Atelier and may not be reproduced commercially without prior written consent." })
      ] })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "mt-12 pt-8 border-t border-outline-variant flex flex-wrap items-center gap-6", children: [
      /* @__PURE__ */ jsx(
        "a",
        {
          href: isPrivacy ? "#terms" : "#privacy",
          onClick: (e) => handleLink(e, isPrivacy ? "terms" : "privacy"),
          className: "font-label text-label-md uppercase tracking-wider text-on-surface underline underline-offset-4 hover:text-secondary",
          children: isPrivacy ? "Read Terms of Service" : "Read Privacy Policy"
        }
      ),
      /* @__PURE__ */ jsx(
        "a",
        {
          href: "#home",
          onClick: (e) => handleLink(e, "home"),
          className: "font-label text-label-md uppercase tracking-wider text-secondary underline underline-offset-4 hover:text-on-surface",
          children: "Return to Storefront"
        }
      )
    ] })
  ] });
}
export {
  LegalPage
};
