import { jsx, jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { formatCurrency } from "../data/catalog";
import { api, setApiAuthToken } from "../lib/api";
import { EditorialImage } from "../components/EditorialImage";
const STATUS_LABELS = {
  confirmed: "Order Confirmed",
  preparing: "Preparing Shipment",
  shipped: "In Transit",
  delivered: "Delivered",
  cancelled: "Cancelled"
};
function handleAnchorClick(e, action) {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
    return;
  }
  e.preventDefault();
  action();
}
function AccountPage({ onNavigate, onOpenAuth }) {
  const { user, orders, authReady, isAuthenticated, isAdmin, logout } = useAuth();
  const [lookupOrderNumber, setLookupOrderNumber] = useState("");
  const [lookupEmail, setLookupEmail] = useState("");
  const [lookupResult, setLookupResult] = useState(null);
  const [lookupError, setLookupError] = useState(null);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwSaving, setPwSaving] = useState(false);
  const [pwError, setPwError] = useState(null);
  const [pwSuccess, setPwSuccess] = useState(null);
  const handleLookup = async (e) => {
    e.preventDefault();
    setLookupError(null);
    setLookupLoading(true);
    try {
      const res = await api.lookupOrder(lookupOrderNumber, lookupEmail);
      setLookupResult(res.order);
    } catch (err) {
      setLookupResult(null);
      setLookupError(err instanceof Error ? err.message : "Order not found.");
    } finally {
      setLookupLoading(false);
    }
  };
  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPwError(null);
    setPwSuccess(null);
    if (newPassword.length < 8) {
      setPwError("New password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwError("New passwords do not match.");
      return;
    }
    setPwSaving(true);
    try {
      const res = await api.changePassword({ currentPassword, newPassword });
      if (res.token) setApiAuthToken(res.token);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPwSuccess("Your password has been updated.");
    } catch (err) {
      setPwError(err instanceof Error ? err.message : "Unable to update password.");
    } finally {
      setPwSaving(false);
    }
  };
  return /* @__PURE__ */ jsxs("div", { className: "max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 md:py-16", children: [
    /* @__PURE__ */ jsxs("div", { className: "border-b border-outline-variant pb-6 mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4", children: [
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("p", { className: "font-label text-label-sm uppercase tracking-widest text-secondary mb-2", children: "Client Services" }),
        /* @__PURE__ */ jsx("h1", { className: "font-display text-display-md-mobile md:text-display-md text-on-surface", children: isAuthenticated && user ? `Welcome, ${user.name}` : "Account & Order Lookup" })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center gap-3", children: [
        isAdmin && /* @__PURE__ */ jsx(
          "a",
          {
            href: "#admin",
            onClick: (e) => handleAnchorClick(e, () => onNavigate("admin")),
            className: "px-5 py-2.5 bg-primary text-on-primary rounded-sm font-label text-label-sm uppercase tracking-widest hover:bg-primary-container transition-colors whitespace-nowrap",
            children: "Open Admin Dashboard"
          }
        ),
        isAuthenticated ? /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            onClick: () => {
              logout();
              onNavigate("home");
            },
            className: "px-5 py-2.5 border border-outline-variant text-on-surface rounded-sm font-label text-label-sm uppercase tracking-widest hover:border-primary transition-colors whitespace-nowrap",
            children: "Sign Out"
          }
        ) : /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            onClick: onOpenAuth,
            className: "px-6 py-2.5 bg-primary text-on-primary rounded-sm font-label text-label-sm uppercase tracking-widest hover:bg-primary-container transition-colors whitespace-nowrap",
            children: "Sign In / Register"
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start", children: [
      /* @__PURE__ */ jsxs("div", { className: "lg:col-span-7 flex flex-col gap-6", children: [
        /* @__PURE__ */ jsx("h2", { className: "font-headline text-headline-md text-on-surface", children: "Your Order History" }),
        !authReady ? /* @__PURE__ */ jsx("div", { className: "bg-surface-container-low border border-outline-variant/60 p-8", children: /* @__PURE__ */ jsx("p", { className: "font-body text-body-md text-on-surface-variant", children: "Restoring your client session..." }) }) : !isAuthenticated ? /* @__PURE__ */ jsxs("div", { className: "bg-surface-container-low border border-outline-variant/60 p-8", children: [
          /* @__PURE__ */ jsx("p", { className: "font-body text-body-lg text-on-surface-variant mb-6", children: "Sign in to view orders placed under your account, manage your saved wishlist across sessions, and streamline checkout." }),
          /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              onClick: onOpenAuth,
              className: "bg-primary text-on-primary px-7 py-3 rounded-sm font-label text-label-md uppercase tracking-widest hover:bg-primary-container transition-colors",
              children: "Sign In to Your Account"
            }
          )
        ] }) : orders.length === 0 ? /* @__PURE__ */ jsxs("div", { className: "bg-surface-container-low border border-outline-variant/60 p-8", children: [
          /* @__PURE__ */ jsxs("p", { className: "font-body text-body-md text-on-surface-variant mb-5", children: [
            "You have not placed any orders yet under ",
            /* @__PURE__ */ jsx("span", { className: "text-on-surface", children: user?.email }),
            "."
          ] }),
          /* @__PURE__ */ jsx(
            "a",
            {
              href: "#women",
              onClick: (e) => handleAnchorClick(e, () => onNavigate("women")),
              className: "inline-block bg-primary text-on-primary px-6 py-3 rounded-sm font-label text-label-sm uppercase tracking-widest hover:bg-primary-container transition-colors",
              children: "Explore Collections"
            }
          )
        ] }) : /* @__PURE__ */ jsx("div", { className: "flex flex-col gap-6", children: orders.map((order) => /* @__PURE__ */ jsxs(
          "article",
          {
            className: "bg-surface-container-low border border-outline-variant/60 p-6",
            children: [
              /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-outline-variant mb-4", children: [
                /* @__PURE__ */ jsxs("div", { children: [
                  /* @__PURE__ */ jsx("p", { className: "font-mono text-mono-md text-on-surface", children: order.orderNumber }),
                  /* @__PURE__ */ jsxs("p", { className: "font-body text-body-sm text-on-surface-variant", children: [
                    "Placed ",
                    new Date(order.createdAt).toLocaleDateString("en-US", {
                      month: "long",
                      day: "numeric",
                      year: "numeric"
                    })
                  ] })
                ] }),
                /* @__PURE__ */ jsxs("div", { className: "text-right", children: [
                  /* @__PURE__ */ jsx("p", { className: "font-label text-label-sm uppercase tracking-wider text-secondary", children: STATUS_LABELS[order.status] || order.status }),
                  /* @__PURE__ */ jsx("p", { className: "font-title text-title-md text-on-surface tabular-nums", children: formatCurrency(order.total) })
                ] })
              ] }),
              /* @__PURE__ */ jsx("div", { className: "flex flex-col gap-3", children: order.items.map((item, idx) => /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-4", children: [
                /* @__PURE__ */ jsx("div", { className: "w-12 h-16 bg-surface-container shrink-0 overflow-hidden", children: /* @__PURE__ */ jsx(
                  EditorialImage,
                  {
                    src: item.image,
                    alt: item.name,
                    className: "w-full h-full object-cover"
                  }
                ) }),
                /* @__PURE__ */ jsxs("div", { className: "flex-1 min-w-0 flex justify-between gap-3 sm:gap-4", children: [
                  /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
                    /* @__PURE__ */ jsx("p", { className: "font-title text-title-md text-on-surface truncate", children: item.name }),
                    /* @__PURE__ */ jsxs("p", { className: "font-body text-body-sm text-on-surface-variant", children: [
                      item.color,
                      " \xB7 Size ",
                      item.size,
                      " \xB7 Qty ",
                      item.quantity
                    ] })
                  ] }),
                  /* @__PURE__ */ jsx("span", { className: "font-body text-body-md text-on-surface tabular-nums shrink-0", children: formatCurrency(item.price * item.quantity) })
                ] })
              ] }, `${order.id}-${idx}`)) })
            ]
          },
          order.id
        )) }),
        authReady && isAuthenticated && user && user.id !== "env-admin" && /* @__PURE__ */ jsxs("section", { className: "mt-4 bg-surface-container-low border border-outline-variant/60 p-6 sm:p-8", children: [
          /* @__PURE__ */ jsx("p", { className: "font-label text-label-sm uppercase tracking-widest text-secondary mb-1", children: "Account Security" }),
          /* @__PURE__ */ jsx("h2", { className: "font-headline text-headline-sm text-on-surface mb-4", children: "Update Password" }),
          /* @__PURE__ */ jsxs("form", { onSubmit: handlePasswordChange, className: "flex flex-col gap-4 max-w-md", children: [
            /* @__PURE__ */ jsxs("label", { className: "flex flex-col gap-1.5", children: [
              /* @__PURE__ */ jsx("span", { className: "font-label text-label-sm uppercase tracking-wider text-on-surface", children: "Current Password" }),
              /* @__PURE__ */ jsx(
                "input",
                {
                  type: "password",
                  required: true,
                  autoComplete: "current-password",
                  value: currentPassword,
                  onChange: (e) => setCurrentPassword(e.target.value),
                  className: "w-full bg-surface-container-lowest border border-outline-variant rounded-sm px-4 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
                }
              )
            ] }),
            /* @__PURE__ */ jsxs("label", { className: "flex flex-col gap-1.5", children: [
              /* @__PURE__ */ jsx("span", { className: "font-label text-label-sm uppercase tracking-wider text-on-surface", children: "New Password (Min 8 characters)" }),
              /* @__PURE__ */ jsx(
                "input",
                {
                  type: "password",
                  required: true,
                  minLength: 8,
                  autoComplete: "new-password",
                  value: newPassword,
                  onChange: (e) => setNewPassword(e.target.value),
                  className: "w-full bg-surface-container-lowest border border-outline-variant rounded-sm px-4 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
                }
              )
            ] }),
            /* @__PURE__ */ jsxs("label", { className: "flex flex-col gap-1.5", children: [
              /* @__PURE__ */ jsx("span", { className: "font-label text-label-sm uppercase tracking-wider text-on-surface", children: "Confirm New Password" }),
              /* @__PURE__ */ jsx(
                "input",
                {
                  type: "password",
                  required: true,
                  minLength: 8,
                  autoComplete: "new-password",
                  value: confirmPassword,
                  onChange: (e) => setConfirmPassword(e.target.value),
                  className: "w-full bg-surface-container-lowest border border-outline-variant rounded-sm px-4 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
                }
              )
            ] }),
            pwError && /* @__PURE__ */ jsx("p", { role: "alert", className: "font-body text-body-sm text-error", children: pwError }),
            pwSuccess && /* @__PURE__ */ jsx("p", { role: "status", className: "font-body text-body-sm text-success", children: pwSuccess }),
            /* @__PURE__ */ jsx(
              "button",
              {
                type: "submit",
                disabled: pwSaving,
                className: "self-start bg-primary text-on-primary px-6 py-2.5 rounded-sm font-label text-label-sm uppercase tracking-widest hover:bg-primary-container transition-colors disabled:opacity-60",
                children: pwSaving ? "Updating..." : "Save New Password"
              }
            )
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxs("aside", { className: "lg:col-span-5 bg-surface-container-low border border-outline-variant/60 p-6 sm:p-8", children: [
        /* @__PURE__ */ jsx("p", { className: "font-label text-label-sm uppercase tracking-widest text-secondary mb-2", children: "Order Tracking" }),
        /* @__PURE__ */ jsx("h2", { className: "font-headline text-headline-md text-on-surface mb-4", children: "Check Order Status" }),
        /* @__PURE__ */ jsx("p", { className: "font-body text-body-md text-on-surface-variant mb-6", children: "Enter your StyleNest order number and email address to inspect shipment progress." }),
        /* @__PURE__ */ jsxs("form", { onSubmit: handleLookup, className: "flex flex-col gap-4", children: [
          /* @__PURE__ */ jsxs("label", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ jsx("span", { className: "font-label text-label-sm uppercase tracking-wider text-on-surface", children: "Order Number" }),
            /* @__PURE__ */ jsx(
              "input",
              {
                type: "text",
                required: true,
                value: lookupOrderNumber,
                onChange: (e) => setLookupOrderNumber(e.target.value),
                placeholder: "#SN-2026-8492",
                className: "w-full bg-surface-container-lowest border border-outline-variant rounded-sm px-4 py-2.5 font-mono text-mono-md text-on-surface focus:border-primary focus:outline-none"
              }
            )
          ] }),
          /* @__PURE__ */ jsxs("label", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ jsx("span", { className: "font-label text-label-sm uppercase tracking-wider text-on-surface", children: "Order Email" }),
            /* @__PURE__ */ jsx(
              "input",
              {
                type: "email",
                required: true,
                autoComplete: "email",
                value: lookupEmail,
                onChange: (e) => setLookupEmail(e.target.value),
                placeholder: "name@domain.com",
                className: "w-full bg-surface-container-lowest border border-outline-variant rounded-sm px-4 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
              }
            )
          ] }),
          /* @__PURE__ */ jsx(
            "button",
            {
              type: "submit",
              disabled: lookupLoading,
              className: "w-full bg-primary text-on-primary py-3 rounded-sm font-label text-label-md uppercase tracking-widest hover:bg-primary-container transition-colors disabled:opacity-60",
              children: lookupLoading ? "Checking..." : "Track Order"
            }
          )
        ] }),
        lookupError && /* @__PURE__ */ jsx(
          "div",
          {
            role: "alert",
            className: "mt-5 p-3 bg-error-container text-on-error-container font-body text-body-sm",
            children: lookupError
          }
        ),
        lookupResult && /* @__PURE__ */ jsxs("div", { className: "mt-6 pt-5 border-t border-outline-variant", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between mb-2", children: [
            /* @__PURE__ */ jsx("span", { className: "font-mono text-mono-md text-on-surface", children: lookupResult.orderNumber }),
            /* @__PURE__ */ jsx("span", { className: "font-label text-label-sm uppercase tracking-wider text-success", children: STATUS_LABELS[lookupResult.status] || lookupResult.status })
          ] }),
          /* @__PURE__ */ jsxs("p", { className: "font-body text-body-sm text-on-surface-variant mb-2", children: [
            lookupResult.customerName,
            " \xB7 ",
            lookupResult.shippingAddress.city,
            ",",
            " ",
            lookupResult.shippingAddress.state
          ] }),
          /* @__PURE__ */ jsxs("p", { className: "font-body text-body-sm text-on-surface-variant mb-3", children: [
            "Estimated Delivery: ",
            lookupResult.estimatedDelivery
          ] }),
          /* @__PURE__ */ jsxs("p", { className: "font-title text-title-md text-on-surface tabular-nums", children: [
            "Total: ",
            formatCurrency(lookupResult.total)
          ] })
        ] })
      ] })
    ] })
  ] });
}
export {
  AccountPage
};
