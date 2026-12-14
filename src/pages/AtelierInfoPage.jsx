import { jsx, jsxs } from "react/jsx-runtime";
import { useState } from "react";
function AtelierInfoPage({ mode, onNavigate }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);
  const handleLink = (e, route) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigate(route);
  };
  if (mode === "not-found") {
    return /* @__PURE__ */ jsxs("div", { className: "max-w-3xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-20 md:py-28 text-center", children: [
      /* @__PURE__ */ jsx("p", { className: "font-label text-label-sm uppercase tracking-widest text-secondary mb-3", children: "404 \xB7 Page Not Found" }),
      /* @__PURE__ */ jsx("h1", { className: "font-display text-display-md-mobile md:text-display-lg text-on-surface mb-4", children: "This Archive Page Could Not Be Located" }),
      /* @__PURE__ */ jsx("p", { className: "font-body text-body-lg text-on-surface-variant mb-10 max-w-xl mx-auto", children: "The route you requested is unavailable or has moved. Continue exploring our current Autumn / Winter collections." }),
      /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center justify-center gap-4", children: [
        /* @__PURE__ */ jsx(
          "a",
          {
            href: "#home",
            onClick: (e) => handleLink(e, "home"),
            className: "inline-flex items-center justify-center bg-primary text-on-primary px-7 py-3.5 rounded-sm font-label text-label-md uppercase tracking-widest hover:bg-primary-container transition-colors",
            children: "Return to Homepage"
          }
        ),
        /* @__PURE__ */ jsx(
          "a",
          {
            href: "#women",
            onClick: (e) => handleLink(e, "women"),
            className: "inline-flex items-center justify-center border border-primary text-on-surface px-7 py-3.5 rounded-sm font-label text-label-md uppercase tracking-widest hover:bg-surface-container transition-colors",
            children: "Shop Women"
          }
        ),
        /* @__PURE__ */ jsx(
          "a",
          {
            href: "#men",
            onClick: (e) => handleLink(e, "men"),
            className: "inline-flex items-center justify-center border border-outline-variant text-on-surface px-7 py-3.5 rounded-sm font-label text-label-md uppercase tracking-widest hover:border-primary transition-colors",
            children: "Shop Men"
          }
        )
      ] })
    ] });
  }
  if (mode === "about") {
    return /* @__PURE__ */ jsxs("div", { className: "max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12 md:py-16", children: [
      /* @__PURE__ */ jsxs("div", { className: "border-b border-outline-variant pb-6 mb-10", children: [
        /* @__PURE__ */ jsx("p", { className: "font-label text-label-sm uppercase tracking-widest text-secondary mb-2", children: "Our Atelier" }),
        /* @__PURE__ */ jsx("h1", { className: "font-display text-display-md-mobile md:text-display-md text-on-surface mb-3", children: "Material Discipline & Architectural Tailoring" }),
        /* @__PURE__ */ jsx("p", { className: "font-body text-body-lg text-on-surface-variant", children: "Founded at 142 Mercer Street in New York, StyleNest crafts wardrobe icons in double-faced Mongolian cashmere, Biella virgin wool, and Como mulberry silk." })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-8 mb-12", children: [
        /* @__PURE__ */ jsxs("div", { className: "bg-surface-container-low border border-outline-variant/60 p-6", children: [
          /* @__PURE__ */ jsx("h2", { className: "font-headline text-headline-sm text-on-surface mb-2", children: "Traceable Provenance" }),
          /* @__PURE__ */ jsx("p", { className: "font-body text-body-md text-on-surface-variant", children: "Every coat, trouser, and knit is produced in small seasonal runs across family-owned Italian mills with full fiber traceability." })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "bg-surface-container-low border border-outline-variant/60 p-6", children: [
          /* @__PURE__ */ jsx("h2", { className: "font-headline text-headline-sm text-on-surface mb-2", children: "Private Client Concierge" }),
          /* @__PURE__ */ jsx("p", { className: "font-body text-body-md text-on-surface-variant", children: "Visit our SoHo flagship for tailored fittings or reach our stylists directly for sizing, fabric care, and private appointment bookings." })
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center gap-4", children: [
        /* @__PURE__ */ jsx(
          "a",
          {
            href: "#women",
            onClick: (e) => handleLink(e, "women"),
            className: "inline-flex items-center justify-center bg-primary text-on-primary px-7 py-3.5 rounded-sm font-label text-label-md uppercase tracking-widest hover:bg-primary-container transition-colors",
            children: "Explore Women"
          }
        ),
        /* @__PURE__ */ jsx(
          "a",
          {
            href: "#men",
            onClick: (e) => handleLink(e, "men"),
            className: "inline-flex items-center justify-center border border-primary text-on-surface px-7 py-3.5 rounded-sm font-label text-label-md uppercase tracking-widest hover:bg-surface-container transition-colors",
            children: "Explore Men"
          }
        ),
        /* @__PURE__ */ jsx(
          "a",
          {
            href: "#contact",
            onClick: (e) => handleLink(e, "contact"),
            className: "font-label text-label-md uppercase tracking-wider text-secondary underline underline-offset-4 hover:text-on-surface ml-2",
            children: "Contact Concierge"
          }
        )
      ] })
    ] });
  }
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSent(true);
    setMessage("");
  };
  return /* @__PURE__ */ jsxs("div", { className: "max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12 md:py-16", children: [
    /* @__PURE__ */ jsxs("div", { className: "border-b border-outline-variant pb-6 mb-10", children: [
      /* @__PURE__ */ jsx("p", { className: "font-label text-label-sm uppercase tracking-widest text-secondary mb-2", children: "Client Services" }),
      /* @__PURE__ */ jsx("h1", { className: "font-display text-display-md-mobile md:text-display-md text-on-surface mb-3", children: "Contact Atelier Concierge" }),
      /* @__PURE__ */ jsx("p", { className: "font-body text-body-lg text-on-surface-variant", children: "142 Mercer Street, New York, NY 10012 \xB7 concierge@stylenest.com \xB7 Monday\u2013Saturday, 10:00\u201319:00 EST" })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-12 gap-10 items-start", children: [
      /* @__PURE__ */ jsxs("form", { onSubmit: handleSubmit, className: "lg:col-span-7 flex flex-col gap-4", children: [
        /* @__PURE__ */ jsxs("label", { className: "flex flex-col gap-1.5", children: [
          /* @__PURE__ */ jsx("span", { className: "font-label text-label-sm uppercase tracking-wider text-on-surface", children: "Full Name" }),
          /* @__PURE__ */ jsx(
            "input",
            {
              type: "text",
              required: true,
              autoComplete: "name",
              value: name,
              onChange: (e) => setName(e.target.value),
              placeholder: "Your name",
              className: "w-full bg-surface-container-lowest border border-outline-variant rounded-sm px-4 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
            }
          )
        ] }),
        /* @__PURE__ */ jsxs("label", { className: "flex flex-col gap-1.5", children: [
          /* @__PURE__ */ jsx("span", { className: "font-label text-label-sm uppercase tracking-wider text-on-surface", children: "Email Address" }),
          /* @__PURE__ */ jsx(
            "input",
            {
              type: "email",
              required: true,
              autoComplete: "email",
              value: email,
              onChange: (e) => setEmail(e.target.value),
              placeholder: "name@domain.com",
              className: "w-full bg-surface-container-lowest border border-outline-variant rounded-sm px-4 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
            }
          )
        ] }),
        /* @__PURE__ */ jsxs("label", { className: "flex flex-col gap-1.5", children: [
          /* @__PURE__ */ jsx("span", { className: "font-label text-label-sm uppercase tracking-wider text-on-surface", children: "Inquiry" }),
          /* @__PURE__ */ jsx(
            "textarea",
            {
              required: true,
              rows: 4,
              value: message,
              onChange: (e) => setMessage(e.target.value),
              placeholder: "Sizing guidance, private appointments, or order assistance...",
              className: "w-full bg-surface-container-lowest border border-outline-variant rounded-sm px-4 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
            }
          )
        ] }),
        /* @__PURE__ */ jsx(
          "button",
          {
            type: "submit",
            className: "bg-primary text-on-primary px-7 py-3.5 rounded-sm font-label text-label-md uppercase tracking-widest hover:bg-primary-container transition-colors self-start",
            children: "Send Inquiry"
          }
        ),
        sent && /* @__PURE__ */ jsx("p", { className: "font-body text-body-md text-success", children: "Thank you. Your inquiry has been noted for our SoHo client concierge." })
      ] }),
      /* @__PURE__ */ jsxs("aside", { className: "lg:col-span-5 bg-surface-container-low border border-outline-variant/60 p-6 flex flex-col gap-4", children: [
        /* @__PURE__ */ jsx("h2", { className: "font-headline text-headline-sm text-on-surface", children: "Flagship Atelier" }),
        /* @__PURE__ */ jsxs("p", { className: "font-body text-body-md text-on-surface-variant", children: [
          "142 Mercer Street",
          /* @__PURE__ */ jsx("br", {}),
          "New York, NY 10012"
        ] }),
        /* @__PURE__ */ jsxs("p", { className: "font-body text-body-md text-on-surface-variant", children: [
          "Email:",
          " ",
          /* @__PURE__ */ jsx(
            "a",
            {
              href: "mailto:concierge@stylenest.com",
              className: "text-on-surface underline underline-offset-4",
              children: "concierge@stylenest.com"
            }
          )
        ] }),
        /* @__PURE__ */ jsx(
          "a",
          {
            href: "#account",
            onClick: (e) => handleLink(e, "account"),
            className: "font-label text-label-sm uppercase tracking-wider text-secondary underline underline-offset-4 hover:text-on-surface",
            children: "Track an Existing Order"
          }
        )
      ] })
    ] })
  ] });
}
export {
  AtelierInfoPage
};
