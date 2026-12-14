import { jsx, jsxs } from "react/jsx-runtime";
const SIZE_ROWS = [
  { size: "XS", chest: '33 \u2013 35"', waist: '25 \u2013 27"', hip: '35 \u2013 37"', it: "38 / 44" },
  { size: "S", chest: '35 \u2013 37"', waist: '27 \u2013 29"', hip: '37 \u2013 39"', it: "40 / 46" },
  { size: "M", chest: '37 \u2013 39"', waist: '29 \u2013 31"', hip: '39 \u2013 41"', it: "42 / 48" },
  { size: "L", chest: '39 \u2013 42"', waist: '31 \u2013 34"', hip: '41 \u2013 44"', it: "44 / 50" },
  { size: "XL", chest: '42 \u2013 45"', waist: '34 \u2013 37"', hip: '44 \u2013 47"', it: "46 / 52" }
];
function SizeGuideModal({ open, onClose }) {
  if (!open) return null;
  return /* @__PURE__ */ jsx(
    "div",
    {
      className: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary/60",
      role: "dialog",
      "aria-modal": "true",
      "aria-label": "Size and Fit Guide",
      onClick: onClose,
      children: /* @__PURE__ */ jsxs(
        "div",
        {
          className: "w-full max-w-xl bg-surface border border-outline-variant p-6 sm:p-8 shadow-2xl",
          onClick: (e) => e.stopPropagation(),
          children: [
            /* @__PURE__ */ jsxs("div", { className: "flex items-start justify-between gap-4 pb-4 border-b border-outline-variant mb-6", children: [
              /* @__PURE__ */ jsxs("div", { children: [
                /* @__PURE__ */ jsx("p", { className: "font-label text-label-sm uppercase tracking-widest text-secondary mb-1", children: "Atelier Sizing" }),
                /* @__PURE__ */ jsx("h2", { className: "font-headline text-headline-md text-on-surface", children: "Size & Fit Guide" })
              ] }),
              /* @__PURE__ */ jsx(
                "button",
                {
                  type: "button",
                  onClick: onClose,
                  "aria-label": "Close size guide",
                  className: "w-9 h-9 inline-flex items-center justify-center text-on-surface hover:text-secondary",
                  children: /* @__PURE__ */ jsx("span", { className: "material-symbols-outlined text-title-lg", "aria-hidden": "true", children: "close" })
                }
              )
            ] }),
            /* @__PURE__ */ jsx("p", { className: "font-body text-body-md text-on-surface-variant mb-6", children: "StyleNest garments are cut for an architectural, slightly relaxed drape. Take your usual size for the intended atelier silhouette." }),
            /* @__PURE__ */ jsx("div", { className: "overflow-x-auto", children: /* @__PURE__ */ jsxs("table", { className: "w-full text-left border-collapse", children: [
              /* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsxs("tr", { className: "border-b border-outline-variant font-label text-label-sm uppercase tracking-wider text-secondary", children: [
                /* @__PURE__ */ jsx("th", { className: "py-2.5 pr-4", children: "Size" }),
                /* @__PURE__ */ jsx("th", { className: "py-2.5 pr-4", children: "Chest" }),
                /* @__PURE__ */ jsx("th", { className: "py-2.5 pr-4", children: "Waist" }),
                /* @__PURE__ */ jsx("th", { className: "py-2.5 pr-4", children: "Hip" }),
                /* @__PURE__ */ jsx("th", { className: "py-2.5", children: "Italian" })
              ] }) }),
              /* @__PURE__ */ jsx("tbody", { className: "divide-y divide-outline-variant/60 font-body text-body-md text-on-surface tabular-nums", children: SIZE_ROWS.map((row) => /* @__PURE__ */ jsxs("tr", { children: [
                /* @__PURE__ */ jsx("td", { className: "py-3 pr-4 font-medium", children: row.size }),
                /* @__PURE__ */ jsx("td", { className: "py-3 pr-4", children: row.chest }),
                /* @__PURE__ */ jsx("td", { className: "py-3 pr-4", children: row.waist }),
                /* @__PURE__ */ jsx("td", { className: "py-3 pr-4", children: row.hip }),
                /* @__PURE__ */ jsx("td", { className: "py-3", children: row.it })
              ] }, row.size)) })
            ] }) }),
            /* @__PURE__ */ jsx("div", { className: "mt-6 pt-4 border-t border-outline-variant flex justify-end", children: /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                onClick: onClose,
                className: "bg-primary text-on-primary px-6 py-2.5 rounded-sm font-label text-label-md uppercase tracking-widest hover:bg-primary-container transition-colors",
                children: "Close Guide"
              }
            ) })
          ]
        }
      )
    }
  );
}
export {
  SizeGuideModal
};
