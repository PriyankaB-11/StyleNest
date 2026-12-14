import { jsx, jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { EDITORIAL_IMAGES, TRENDING_EDITS } from "../data/catalog";
import { api } from "../lib/api";
import { EditorialImage } from "../components/EditorialImage";
import { ProductCard } from "../components/ProductCard";
function handleAnchorClick(e, action) {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
    return;
  }
  e.preventDefault();
  action();
}
function HomePage({
  products,
  wishlistIds,
  onNavigate,
  onOpenProduct,
  onToggleWishlist,
  onAddToBag
}) {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [subscribing, setSubscribing] = useState(false);
  const [subscribeError, setSubscribeError] = useState(null);
  const newArrivals = products.filter((p) => p.isNewArrival).slice(0, 8);
  const handleSubscribe = async (e) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) return;
    setSubscribeError(null);
    setSubscribing(true);
    try {
      await api.subscribeNewsletter(trimmed);
      setSubscribed(true);
      setEmail("");
    } catch (err) {
      setSubscribeError(
        err instanceof Error ? err.message : "Unable to complete subscription."
      );
    } finally {
      setSubscribing(false);
    }
  };
  return /* @__PURE__ */ jsxs("div", { children: [
    /* @__PURE__ */ jsx("section", { className: "relative w-full bg-surface-container-low overflow-hidden", children: /* @__PURE__ */ jsxs("div", { className: "relative min-h-[520px] md:min-h-[640px] lg:min-h-[700px] flex items-end md:items-center", children: [
      /* @__PURE__ */ jsx(
        EditorialImage,
        {
          src: EDITORIAL_IMAGES.hero,
          alt: "StyleNest Autumn Winter tailored wool outerwear editorial",
          fallbackLabel: "StyleNest Atelier",
          loading: "eager",
          fetchPriority: "high",
          className: "absolute inset-0 w-full h-full object-cover object-center"
        }
      ),
      /* @__PURE__ */ jsx("div", { className: "absolute inset-0 bg-primary/70 md:bg-gradient-to-r md:from-primary/85 md:via-primary/65 md:to-primary/25" }),
      /* @__PURE__ */ jsx("div", { className: "relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-14 md:py-20", children: /* @__PURE__ */ jsxs("div", { className: "max-w-xl text-on-primary", children: [
        /* @__PURE__ */ jsx("p", { className: "font-label text-label-sm uppercase tracking-widest text-on-primary mb-4", children: "Autumn / Winter Collection" }),
        /* @__PURE__ */ jsx("h1", { className: "font-display text-display-lg-mobile md:text-display-lg text-balance mb-5", children: "Discover Your Style. Define Your Story." }),
        /* @__PURE__ */ jsx("p", { className: "font-body text-body-lg text-on-primary text-pretty mb-8 max-w-md", children: "Architectural silhouettes crafted in double-faced cashmere, Italian virgin wool, and fluid mulberry silk." }),
        /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-3 sm:gap-4", children: [
          /* @__PURE__ */ jsx(
            "a",
            {
              href: "#men",
              onClick: (e) => handleAnchorClick(e, () => onNavigate("men")),
              className: "inline-flex items-center justify-center min-h-[44px] bg-surface text-on-surface px-4 sm:px-7 py-3.5 rounded-sm font-label text-label-md uppercase tracking-widest hover:bg-surface-variant transition-colors duration-150 whitespace-nowrap",
              children: "Shop Men"
            }
          ),
          /* @__PURE__ */ jsx(
            "a",
            {
              href: "#women",
              onClick: (e) => handleAnchorClick(e, () => onNavigate("women")),
              className: "inline-flex items-center justify-center min-h-[44px] bg-primary/60 text-on-primary border border-on-primary px-4 sm:px-7 py-3.5 rounded-sm font-label text-label-md uppercase tracking-widest hover:bg-primary/80 transition-colors duration-150 whitespace-nowrap",
              children: "Shop Women"
            }
          )
        ] })
      ] }) })
    ] }) }),
    /* @__PURE__ */ jsxs("section", { id: "collections", className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 border-b border-outline-variant pb-5", children: [
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("p", { className: "font-label text-label-sm uppercase tracking-widest text-secondary mb-2", children: "Curated Edits" }),
          /* @__PURE__ */ jsx("h2", { className: "font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface", children: "Trending Collections" })
        ] }),
        /* @__PURE__ */ jsx(
          "a",
          {
            href: "#women",
            onClick: (e) => handleAnchorClick(e, () => onNavigate("women")),
            className: "font-label text-label-md uppercase tracking-wider text-on-surface underline underline-offset-4 hover:text-secondary transition-colors duration-150 self-start sm:self-auto py-1",
            children: "Explore All Edits"
          }
        )
      ] }),
      /* @__PURE__ */ jsx("div", { className: "grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch", children: TRENDING_EDITS.map((edit) => /* @__PURE__ */ jsxs(
        "a",
        {
          href: `#${edit.targetRoute}`,
          onClick: (e) => handleAnchorClick(e, () => onNavigate(edit.targetRoute)),
          className: "group flex flex-col bg-surface h-full text-left",
          children: [
            /* @__PURE__ */ jsx("div", { className: "relative aspect-[4/5] md:aspect-[3/4] w-full overflow-hidden bg-surface-container-low mb-4", children: /* @__PURE__ */ jsx(
              EditorialImage,
              {
                src: edit.image,
                alt: edit.title,
                fallbackLabel: edit.title,
                className: "w-full h-full object-cover group-hover:scale-105 transition-transform duration-450 ease-[cubic-bezier(0.22,1,0.36,1)]"
              }
            ) }),
            /* @__PURE__ */ jsxs("header", { className: "flex flex-col gap-1", children: [
              /* @__PURE__ */ jsx("p", { className: "font-label text-label-sm text-secondary uppercase", children: edit.kicker }),
              /* @__PURE__ */ jsx("h3", { className: "font-headline text-headline-sm text-on-surface", children: edit.title })
            ] }),
            /* @__PURE__ */ jsx("p", { className: "font-body text-body-md text-on-surface-variant mt-1", children: edit.description })
          ]
        },
        edit.id
      )) })
    ] }),
    /* @__PURE__ */ jsx("section", { id: "new-arrivals", className: "bg-surface-container-low py-12 md:py-20", children: /* @__PURE__ */ jsxs("div", { className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10", children: [
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("p", { className: "font-label text-label-sm uppercase tracking-widest text-secondary mb-2", children: "Just Arrived" }),
          /* @__PURE__ */ jsx("h2", { className: "font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface", children: "New Arrivals" })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3", children: [
          /* @__PURE__ */ jsx(
            "a",
            {
              href: "#women",
              onClick: (e) => handleAnchorClick(e, () => onNavigate("women")),
              className: "font-label text-label-md uppercase tracking-wider text-on-surface underline underline-offset-4 hover:text-secondary py-1",
              children: "Shop Women"
            }
          ),
          /* @__PURE__ */ jsx("span", { className: "text-outline-variant", "aria-hidden": "true", children: "/" }),
          /* @__PURE__ */ jsx(
            "a",
            {
              href: "#men",
              onClick: (e) => handleAnchorClick(e, () => onNavigate("men")),
              className: "font-label text-label-md uppercase tracking-wider text-on-surface underline underline-offset-4 hover:text-secondary py-1",
              children: "Shop Men"
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ jsx("div", { className: "grid grid-cols-2 lg:grid-cols-4 gap-x-3.5 gap-y-6 sm:gap-6 md:gap-8 items-stretch", children: newArrivals.map((product) => /* @__PURE__ */ jsx(
        ProductCard,
        {
          product,
          isWishlisted: wishlistIds.includes(product.id),
          cardSurfaceClass: "bg-surface p-2 sm:p-3",
          onOpenProduct,
          onToggleWishlist,
          onAddToBag
        },
        product.id
      )) })
    ] }) }),
    /* @__PURE__ */ jsx("section", { className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20", children: /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-12 bg-surface-variant overflow-hidden", children: [
      /* @__PURE__ */ jsx("div", { className: "lg:col-span-7 relative min-h-[320px] md:min-h-[440px]", children: /* @__PURE__ */ jsx(
        EditorialImage,
        {
          src: EDITORIAL_IMAGES.cashmereCapsuleBanner,
          alt: "The Atelier Cashmere Capsule",
          fallbackLabel: "The Cashmere Edit",
          className: "w-full h-full object-cover"
        }
      ) }),
      /* @__PURE__ */ jsxs("div", { className: "lg:col-span-5 p-6 sm:p-12 lg:p-14 flex flex-col justify-center", children: [
        /* @__PURE__ */ jsx("p", { className: "font-label text-label-sm uppercase tracking-widest text-secondary mb-3", children: "Limited Capsule" }),
        /* @__PURE__ */ jsx("h2", { className: "font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface mb-4", children: "The Cashmere Edit" }),
        /* @__PURE__ */ jsx("p", { className: "font-body text-body-lg text-on-surface-variant text-pretty mb-8", children: "Unlined outerwear and fine-gauge knits crafted from traceable Mongolian cashmere, finished by hand in Milan." }),
        /* @__PURE__ */ jsx("div", { children: /* @__PURE__ */ jsx(
          "a",
          {
            href: "#women",
            onClick: (e) => handleAnchorClick(e, () => onNavigate("women")),
            className: "inline-flex items-center justify-center min-h-[44px] bg-primary text-on-primary px-7 py-3.5 rounded-sm font-label text-label-md uppercase tracking-widest hover:bg-primary-container transition-colors duration-150 whitespace-nowrap",
            children: "Discover Capsule"
          }
        ) })
      ] })
    ] }) }),
    /* @__PURE__ */ jsx("section", { className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 md:pb-24", children: /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8", children: [
      /* @__PURE__ */ jsxs(
        "a",
        {
          href: "#men",
          onClick: (e) => handleAnchorClick(e, () => onNavigate("men")),
          className: "group relative aspect-[4/3] overflow-hidden bg-surface-container-low flex items-end p-5 sm:p-8 text-left",
          children: [
            /* @__PURE__ */ jsx(
              EditorialImage,
              {
                src: EDITORIAL_IMAGES.mensModernTailoring,
                alt: "Men's Outerwear & Tailoring",
                fallbackLabel: "Men's Modern Tailoring",
                className: "absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-450 ease-[cubic-bezier(0.22,1,0.36,1)]"
              }
            ),
            /* @__PURE__ */ jsx("div", { className: "absolute inset-0 bg-gradient-to-t from-primary/90 via-primary/55 to-primary/20" }),
            /* @__PURE__ */ jsxs("div", { className: "relative z-10 text-on-primary", children: [
              /* @__PURE__ */ jsx("p", { className: "font-label text-label-sm uppercase tracking-widest text-on-primary mb-1", children: "Featured Collection" }),
              /* @__PURE__ */ jsx("h3", { className: "font-headline text-headline-lg-mobile md:text-headline-lg mb-2", children: "Men's Modern Tailoring" }),
              /* @__PURE__ */ jsx("span", { className: "font-label text-label-md uppercase tracking-wider underline underline-offset-4", children: "Shop Collection" })
            ] })
          ]
        }
      ),
      /* @__PURE__ */ jsxs(
        "a",
        {
          href: "#women",
          onClick: (e) => handleAnchorClick(e, () => onNavigate("women")),
          className: "group relative aspect-[4/3] overflow-hidden bg-surface-container-low flex items-end p-5 sm:p-8 text-left",
          children: [
            /* @__PURE__ */ jsx(
              EditorialImage,
              {
                src: EDITORIAL_IMAGES.womensFluidSilhouettes,
                alt: "Women's Essential Silhouettes",
                fallbackLabel: "Women's Fluid Silhouettes",
                className: "absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-450 ease-[cubic-bezier(0.22,1,0.36,1)]"
              }
            ),
            /* @__PURE__ */ jsx("div", { className: "absolute inset-0 bg-gradient-to-t from-primary/90 via-primary/55 to-primary/20" }),
            /* @__PURE__ */ jsxs("div", { className: "relative z-10 text-on-primary", children: [
              /* @__PURE__ */ jsx("p", { className: "font-label text-label-sm uppercase tracking-widest text-on-primary mb-1", children: "Featured Collection" }),
              /* @__PURE__ */ jsx("h3", { className: "font-headline text-headline-lg-mobile md:text-headline-lg mb-2", children: "Women's Fluid Silhouettes" }),
              /* @__PURE__ */ jsx("span", { className: "font-label text-label-md uppercase tracking-wider underline underline-offset-4", children: "Shop Collection" })
            ] })
          ]
        }
      )
    ] }) }),
    /* @__PURE__ */ jsx("section", { className: "border-t border-outline-variant bg-surface-container-low py-14 md:py-20", children: /* @__PURE__ */ jsxs("div", { className: "max-w-2xl mx-auto px-4 sm:px-6 text-center", children: [
      /* @__PURE__ */ jsx("p", { className: "font-label text-label-sm uppercase tracking-widest text-secondary mb-3", children: "Private Client List" }),
      /* @__PURE__ */ jsx("h2", { className: "font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface mb-3", children: "Receive Seasonal Lookbooks" }),
      /* @__PURE__ */ jsx("p", { className: "font-body text-body-md text-on-surface-variant text-pretty mb-8", children: "Be the first to preview new atelier releases, private trunk shows, and editorial stories." }),
      /* @__PURE__ */ jsxs(
        "form",
        {
          onSubmit: handleSubscribe,
          className: "flex flex-col sm:flex-row gap-3 max-w-md mx-auto",
          children: [
            /* @__PURE__ */ jsx("label", { htmlFor: "newsletter-email", className: "sr-only", children: "Email address" }),
            /* @__PURE__ */ jsx(
              "input",
              {
                id: "newsletter-email",
                type: "email",
                required: true,
                autoComplete: "email",
                value: email,
                onChange: (e) => {
                  setEmail(e.target.value);
                  if (subscribed) setSubscribed(false);
                  if (subscribeError) setSubscribeError(null);
                },
                placeholder: "Enter your email address",
                className: "flex-1 bg-surface-container-lowest border border-outline-variant rounded-sm px-4 py-3 font-body text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:outline-none"
              }
            ),
            /* @__PURE__ */ jsx(
              "button",
              {
                type: "submit",
                disabled: subscribing,
                className: "min-h-[44px] bg-primary text-on-primary px-7 py-3 rounded-sm font-label text-label-md uppercase tracking-widest hover:bg-primary-container transition-colors duration-150 whitespace-nowrap disabled:opacity-60",
                children: subscribing ? "Joining..." : subscribed ? "Subscribed" : "Subscribe"
              }
            )
          ]
        }
      ),
      subscribeError && /* @__PURE__ */ jsx("p", { role: "alert", className: "mt-3 font-body text-body-sm text-error", children: subscribeError }),
      subscribed && !subscribeError && /* @__PURE__ */ jsx("p", { className: "mt-3 font-body text-body-sm text-success", children: "You are now registered for seasonal StyleNest lookbooks and private releases." })
    ] }) })
  ] });
}
export {
  HomePage
};
