import { jsx, jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
function EditorialImage({
  src,
  alt,
  className = "w-full h-full object-cover",
  fallbackLabel,
  loading = "lazy",
  fetchPriority = "auto"
}) {
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    setFailed(false);
  }, [src]);
  if (failed || !src) {
    return /* @__PURE__ */ jsxs(
      "div",
      {
        role: "img",
        "aria-label": alt,
        className: "w-full h-full flex flex-col items-center justify-center bg-surface-container-low text-on-surface-variant p-6 text-center select-none",
        children: [
          /* @__PURE__ */ jsx("span", { className: "font-headline text-headline-sm text-on-surface mb-1", children: fallbackLabel || "StyleNest" }),
          /* @__PURE__ */ jsx("span", { className: "font-label text-label-sm uppercase tracking-widest text-secondary", children: "Atelier Archive" })
        ]
      }
    );
  }
  return /* @__PURE__ */ jsx(
    "img",
    {
      src,
      alt,
      loading,
      decoding: "async",
      fetchPriority,
      referrerPolicy: "no-referrer",
      onError: () => setFailed(true),
      className
    }
  );
}
export {
  EditorialImage
};
