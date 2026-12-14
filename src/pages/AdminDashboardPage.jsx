import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { formatCurrency } from "../data/catalog";
import { api } from "../lib/api";
import { EditorialImage } from "../components/EditorialImage";
const ORDER_STATUS_OPTIONS = [
  { value: "confirmed", label: "Confirmed" },
  { value: "preparing", label: "Preparing Shipment" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" }
];
const DEFAULT_NEW_PRODUCT = {
  name: "",
  subtitle: "",
  department: "women",
  category: "outerwear",
  price: "480",
  stock: "12",
  collectionKicker: "Autumn / Winter Atelier",
  description: "",
  composition: "100% Italian Virgin Wool.",
  origin: "Crafted in Milan, Italy.",
  image: "/src/assets/images/cashmere_belted_coat_1795928631291.jpg",
  isNewArrival: true
};
function AdminDashboardPage({
  onNavigate,
  onCatalogMutated
}) {
  const { isAdmin, user, authReady, adminLogin, claimAdmin, logout } = useAuth();
  const [bootstrap, setBootstrap] = useState(null);
  const [authEmail, setAuthEmail] = useState("");
  const [authName, setAuthName] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState(null);
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [summary, setSummary] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [subscribers, setSubscribers] = useState([]);
  const [catalogSearch, setCatalogSearch] = useState("");
  const [catalogDept, setCatalogDept] = useState("all");
  const [orderStatusFilter, setOrderStatusFilter] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState(null);
  const [productForm, setProductForm] = useState(DEFAULT_NEW_PRODUCT);
  const [savingProduct, setSavingProduct] = useState(false);
  const [modalError, setModalError] = useState(null);
  const [statusNotice, setStatusNotice] = useState(null);
  const [confirmDeleteProductId, setConfirmDeleteProductId] = useState(null);
  const [confirmDeleteSubscriberId, setConfirmDeleteSubscriberId] = useState(null);
  useEffect(() => {
    if (!isAdmin) {
      api.getAdminStatus().then(setBootstrap).catch(() => {
        setBootstrap({
          envPasscodeConfigured: false,
          adminClaimed: false,
          storageMode: "local"
        });
      });
    }
  }, [isAdmin]);
  const loadAdminData = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    setError(null);
    try {
      const [dashRes, prodRes, ordRes, custRes, subRes] = await Promise.all([
        api.fetchAdminDashboard(),
        api.fetchAdminProducts(),
        api.fetchAdminOrders(),
        api.fetchAdminCustomers(),
        api.fetchAdminSubscribers()
      ]);
      setSummary(dashRes);
      setProducts(prodRes.products);
      setOrders(ordRes.orders);
      setCustomers(custRes.customers);
      setSubscribers(subRes.subscribers);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load admin workspace.");
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);
  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);
  const handleClaimOrLogin = async (e) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSubmitting(true);
    try {
      const shouldClaim = bootstrap && !bootstrap.envPasscodeConfigured && !bootstrap.adminClaimed;
      if (shouldClaim) {
        await claimAdmin(authName, authEmail, authPassword);
      } else {
        await adminLogin(authEmail, authPassword);
      }
      setAuthPassword("");
      setShowPassword(false);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Admin authentication failed.");
    } finally {
      setAuthSubmitting(false);
    }
  };
  const isSafeImagePath = (url) => {
    const trimmed = url.trim();
    if (!trimmed) return false;
    if (trimmed.startsWith("/")) return !trimmed.startsWith("//");
    try {
      const parsed = new URL(trimmed);
      return parsed.protocol === "https:" || parsed.protocol === "http:";
    } catch {
      return false;
    }
  };
  const openCreateModal = () => {
    setEditingProductId(null);
    setProductForm(DEFAULT_NEW_PRODUCT);
    setModalError(null);
    setProductModalOpen(true);
  };
  const openEditModal = (product) => {
    setEditingProductId(product.id);
    setModalError(null);
    setProductForm({
      name: product.name,
      subtitle: product.subtitle,
      department: product.department,
      category: product.category,
      price: String(product.price),
      stock: String(product.stock ?? 10),
      collectionKicker: product.collectionKicker,
      description: product.description,
      composition: product.composition,
      origin: product.origin,
      image: product.image,
      isNewArrival: Boolean(product.isNewArrival)
    });
    setProductModalOpen(true);
  };
  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setModalError(null);
    setError(null);
    if (!isSafeImagePath(productForm.image)) {
      setModalError("Please enter a valid https:// URL or root-relative /src/assets/... image path.");
      return;
    }
    const parsedStock = Number.parseInt(productForm.stock, 10);
    setSavingProduct(true);
    try {
      const payload = {
        name: productForm.name.trim(),
        subtitle: productForm.subtitle.trim(),
        department: productForm.department,
        category: productForm.category,
        price: Number(productForm.price),
        stock: Number.isNaN(parsedStock) ? 0 : Math.max(0, parsedStock),
        collectionKicker: productForm.collectionKicker.trim(),
        description: productForm.description.trim(),
        composition: productForm.composition.trim(),
        origin: productForm.origin.trim(),
        image: productForm.image.trim(),
        isNewArrival: productForm.isNewArrival
      };
      if (editingProductId) {
        await api.updateProduct(editingProductId, payload);
        setStatusNotice(`Updated "${payload.name}" in catalog.`);
      } else {
        await api.createProduct(payload);
        setStatusNotice(`Added "${payload.name}" to catalog.`);
      }
      setProductModalOpen(false);
      await Promise.all([loadAdminData(), onCatalogMutated()]);
    } catch (err) {
      setModalError(err instanceof Error ? err.message : "Unable to save product.");
    } finally {
      setSavingProduct(false);
    }
  };
  const handleDeleteProduct = async (id) => {
    try {
      await api.deleteProduct(id);
      setConfirmDeleteProductId(null);
      setStatusNotice("Piece removed from catalog.");
      await Promise.all([loadAdminData(), onCatalogMutated()]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete product.");
    }
  };
  const handleUpdateOrderStatus = async (orderId, status) => {
    try {
      await api.updateOrderStatus(orderId, status);
      await loadAdminData();
      if (selectedOrder?.id === orderId) {
        setSelectedOrder((prev) => prev ? { ...prev, status } : null);
      }
      setStatusNotice(`Order status updated to "${status}".`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update order status.");
    }
  };
  const handleDeleteSubscriber = async (id) => {
    try {
      await api.deleteSubscriber(id);
      setConfirmDeleteSubscriberId(null);
      setStatusNotice("Subscriber removed.");
      await loadAdminData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to remove subscriber.");
    }
  };
  const exportSubscribersCsv = () => {
    const header = "Email,Subscribed At\n";
    const rows = subscribers.map((s) => `${s.email},${s.createdAt}`).join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "stylenest-subscribers.csv";
    link.click();
    URL.revokeObjectURL(url);
  };
  const filteredProducts = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    return products.filter((p) => {
      if (catalogDept !== "all" && p.department !== catalogDept) return false;
      if (!q) return true;
      return p.name.toLowerCase().includes(q) || p.subtitle.toLowerCase().includes(q) || p.categoryLabel.toLowerCase().includes(q);
    });
  }, [products, catalogSearch, catalogDept]);
  const filteredOrders = useMemo(() => {
    if (orderStatusFilter === "all") return orders;
    return orders.filter((o) => o.status === orderStatusFilter);
  }, [orders, orderStatusFilter]);
  if (!authReady) {
    return /* @__PURE__ */ jsxs("div", { className: "max-w-md mx-auto w-full px-4 py-14 md:py-24 text-center", children: [
      /* @__PURE__ */ jsx("p", { className: "font-label text-label-sm uppercase tracking-widest text-secondary mb-2", children: "StyleNest Operations" }),
      /* @__PURE__ */ jsx("p", { className: "font-body text-body-md text-on-surface-variant", children: "Verifying administrator session..." })
    ] });
  }
  if (!isAdmin) {
    const isFirstRunClaim = bootstrap && !bootstrap.envPasscodeConfigured && !bootstrap.adminClaimed;
    return /* @__PURE__ */ jsx("div", { className: "max-w-md mx-auto w-full px-4 py-14 md:py-24", children: /* @__PURE__ */ jsxs("div", { className: "bg-surface-container-low border border-outline-variant p-7 sm:p-9", children: [
      /* @__PURE__ */ jsx("p", { className: "font-label text-label-sm uppercase tracking-widest text-secondary mb-2", children: "StyleNest Operations" }),
      /* @__PURE__ */ jsx("h1", { className: "font-headline text-headline-lg text-on-surface mb-2", children: isFirstRunClaim ? "Claim Admin Access" : "Admin Sign In" }),
      /* @__PURE__ */ jsx("p", { className: "font-body text-body-md text-on-surface-variant mb-6", children: isFirstRunClaim ? "First-run setup: create your owner credentials to manage catalog pieces, orders, and client lists." : "Enter your administrator credentials to access the StyleNest management console." }),
      authError && /* @__PURE__ */ jsx(
        "div",
        {
          role: "alert",
          className: "mb-5 p-3 bg-error-container text-on-error-container font-body text-body-sm",
          children: authError
        }
      ),
      /* @__PURE__ */ jsxs("form", { onSubmit: handleClaimOrLogin, className: "flex flex-col gap-4", children: [
        isFirstRunClaim && /* @__PURE__ */ jsxs("label", { className: "flex flex-col gap-1.5", children: [
          /* @__PURE__ */ jsx("span", { className: "font-label text-label-sm uppercase tracking-wider text-on-surface", children: "Owner Name" }),
          /* @__PURE__ */ jsx(
            "input",
            {
              type: "text",
              required: true,
              autoComplete: "name",
              placeholder: "Atelier Administrator",
              value: authName,
              onChange: (e) => setAuthName(e.target.value),
              className: "w-full bg-surface-container-lowest border border-outline-variant rounded-sm px-4 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
            }
          )
        ] }),
        (!bootstrap?.envPasscodeConfigured || isFirstRunClaim) && /* @__PURE__ */ jsxs("label", { className: "flex flex-col gap-1.5", children: [
          /* @__PURE__ */ jsx("span", { className: "font-label text-label-sm uppercase tracking-wider text-on-surface", children: "Admin Email" }),
          /* @__PURE__ */ jsx(
            "input",
            {
              type: "email",
              required: true,
              autoComplete: "email",
              placeholder: "admin@stylenest.com",
              value: authEmail,
              onChange: (e) => setAuthEmail(e.target.value),
              className: "w-full bg-surface-container-lowest border border-outline-variant rounded-sm px-4 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
            }
          )
        ] }),
        /* @__PURE__ */ jsxs("label", { className: "flex flex-col gap-1.5", children: [
          /* @__PURE__ */ jsx("span", { className: "font-label text-label-sm uppercase tracking-wider text-on-surface", children: bootstrap?.envPasscodeConfigured ? "Admin Passcode" : "Password" }),
          /* @__PURE__ */ jsxs("div", { className: "relative flex items-center", children: [
            /* @__PURE__ */ jsx(
              "input",
              {
                type: showPassword ? "text" : "password",
                required: true,
                autoComplete: isFirstRunClaim ? "new-password" : "current-password",
                minLength: bootstrap?.envPasscodeConfigured ? 1 : 8,
                value: authPassword,
                onChange: (e) => setAuthPassword(e.target.value),
                placeholder: isFirstRunClaim ? "Choose password (8+ characters)" : "Enter password",
                className: "w-full bg-surface-container-lowest border border-outline-variant rounded-sm pl-4 pr-11 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
              }
            ),
            /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                onClick: () => setShowPassword((prev) => !prev),
                "aria-label": showPassword ? "Hide password" : "Show password",
                "aria-pressed": showPassword,
                className: "absolute right-1.5 w-9 h-9 inline-flex items-center justify-center text-on-surface-variant hover:text-on-surface",
                children: /* @__PURE__ */ jsx("span", { className: "material-symbols-outlined text-title-md", "aria-hidden": "true", children: showPassword ? "visibility_off" : "visibility" })
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ jsx(
          "button",
          {
            type: "submit",
            disabled: authSubmitting,
            className: "mt-2 w-full bg-primary text-on-primary py-3.5 rounded-sm font-label text-label-md uppercase tracking-widest hover:bg-primary-container transition-colors disabled:opacity-60",
            children: authSubmitting ? "Verifying..." : isFirstRunClaim ? "Initialize Admin Account" : "Sign In to Dashboard"
          }
        )
      ] }),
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
          className: "mt-5 block w-full py-2 text-center font-label text-label-sm uppercase tracking-wider text-on-surface-variant hover:text-on-surface underline underline-offset-4",
          children: "Return to Storefront"
        }
      )
    ] }) });
  }
  return /* @__PURE__ */ jsxs("div", { className: "max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 md:py-12", children: [
    /* @__PURE__ */ jsxs("div", { className: "flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-outline-variant mb-8", children: [
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("p", { className: "font-label text-label-sm uppercase tracking-widest text-secondary mb-1", children: "StyleNest / Atelier Console" }),
        /* @__PURE__ */ jsx("h1", { className: "font-headline text-headline-lg text-on-surface", children: "Administration Dashboard" })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center gap-2.5 sm:gap-3", children: [
        /* @__PURE__ */ jsxs("span", { className: "font-body text-body-sm text-on-surface-variant hidden md:inline", children: [
          "Signed in as ",
          user?.email
        ] }),
        /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            onClick: openCreateModal,
            className: "px-5 py-2.5 bg-primary text-on-primary rounded-sm font-label text-label-sm uppercase tracking-widest hover:bg-primary-container transition-colors whitespace-nowrap",
            children: "+ Add Piece"
          }
        ),
        /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            onClick: logout,
            className: "px-4 py-2.5 border border-outline-variant text-on-surface rounded-sm font-label text-label-sm uppercase tracking-widest hover:border-primary transition-colors whitespace-nowrap",
            children: "Sign Out"
          }
        )
      ] })
    ] }),
    error && /* @__PURE__ */ jsxs(
      "div",
      {
        role: "alert",
        className: "mb-6 p-4 bg-error-container text-on-error-container font-body text-body-md flex items-center justify-between gap-4",
        children: [
          /* @__PURE__ */ jsx("span", { children: error }),
          /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              onClick: () => setError(null),
              className: "font-label text-label-sm uppercase underline shrink-0",
              children: "Dismiss"
            }
          )
        ]
      }
    ),
    statusNotice && /* @__PURE__ */ jsxs(
      "div",
      {
        role: "status",
        className: "mb-6 p-4 bg-surface-container-low border border-outline-variant text-on-surface font-body text-body-md flex items-center justify-between gap-4",
        children: [
          /* @__PURE__ */ jsx("span", { children: statusNotice }),
          /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              onClick: () => setStatusNotice(null),
              className: "font-label text-label-sm uppercase underline shrink-0",
              children: "Dismiss"
            }
          )
        ]
      }
    ),
    /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-12 gap-8 items-start", children: [
      /* @__PURE__ */ jsxs("aside", { className: "lg:col-span-3 flex flex-row lg:flex-col gap-1.5 overflow-x-auto pb-2 lg:pb-0 border-b lg:border-b-0 lg:border-r border-outline-variant lg:pr-6", children: [
        [
          { id: "overview", label: "Overview", icon: "dashboard" },
          { id: "catalog", label: `Catalog (${products.length})`, icon: "inventory_2" },
          { id: "orders", label: `Orders (${orders.length})`, icon: "receipt_long" },
          { id: "customers", label: `Customers (${customers.length})`, icon: "group" },
          { id: "subscribers", label: `Subscribers (${subscribers.length})`, icon: "mail" }
        ].map((tab) => {
          const active = activeTab === tab.id;
          return /* @__PURE__ */ jsxs(
            "button",
            {
              type: "button",
              onClick: () => setActiveTab(tab.id),
              className: `inline-flex items-center gap-3 px-4 py-2.5 text-left font-label text-label-md uppercase tracking-wider transition-colors whitespace-nowrap shrink-0 ${active ? "bg-primary text-on-primary" : "text-on-surface hover:bg-surface-container-low"}`,
              children: [
                /* @__PURE__ */ jsx("span", { className: "material-symbols-outlined text-title-md", "aria-hidden": "true", children: tab.icon }),
                /* @__PURE__ */ jsx("span", { children: tab.label })
              ]
            },
            tab.id
          );
        }),
        /* @__PURE__ */ jsxs(
          "a",
          {
            href: "#home",
            onClick: (e) => {
              if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                e.preventDefault();
                onNavigate("home");
              }
            },
            className: "inline-flex items-center gap-3 px-4 py-2.5 text-left font-label text-label-md uppercase tracking-wider text-secondary hover:bg-surface-container-low transition-colors whitespace-nowrap shrink-0 lg:mt-4",
            children: [
              /* @__PURE__ */ jsx("span", { className: "material-symbols-outlined text-title-md", "aria-hidden": "true", children: "storefront" }),
              /* @__PURE__ */ jsx("span", { children: "View Storefront" })
            ]
          }
        )
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "lg:col-span-9 min-w-0", children: [
        loading && !summary ? /* @__PURE__ */ jsx("div", { className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4", children: [1, 2, 3, 4].map((i) => /* @__PURE__ */ jsx(
          "div",
          {
            className: "h-28 bg-surface-container-low border border-outline-variant/60 animate-pulse"
          },
          i
        )) }) : null,
        activeTab === "overview" && summary && /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-8", children: [
          /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4", children: [
            /* @__PURE__ */ jsxs("div", { className: "bg-surface-container-low border border-outline-variant/70 p-5", children: [
              /* @__PURE__ */ jsx("p", { className: "font-label text-label-sm uppercase tracking-wider text-secondary mb-2", children: "Total Revenue" }),
              /* @__PURE__ */ jsx("p", { className: "font-headline text-headline-lg text-on-surface tabular-nums", children: formatCurrency(summary.metrics.totalRevenue) })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "bg-surface-container-low border border-outline-variant/70 p-5", children: [
              /* @__PURE__ */ jsx("p", { className: "font-label text-label-sm uppercase tracking-wider text-secondary mb-2", children: "Total Orders" }),
              /* @__PURE__ */ jsx("p", { className: "font-headline text-headline-lg text-on-surface tabular-nums", children: summary.metrics.totalOrders })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "bg-surface-container-low border border-outline-variant/70 p-5", children: [
              /* @__PURE__ */ jsx("p", { className: "font-label text-label-sm uppercase tracking-wider text-secondary mb-2", children: "Catalog Pieces" }),
              /* @__PURE__ */ jsx("p", { className: "font-headline text-headline-lg text-on-surface tabular-nums", children: summary.metrics.totalProducts }),
              /* @__PURE__ */ jsxs("p", { className: "font-body text-body-sm text-on-surface-variant mt-1 tabular-nums", children: [
                summary.metrics.lowStockCount,
                " low stock (\u2264 8)"
              ] })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "bg-surface-container-low border border-outline-variant/70 p-5", children: [
              /* @__PURE__ */ jsx("p", { className: "font-label text-label-sm uppercase tracking-wider text-secondary mb-2", children: "Client Subscribers" }),
              /* @__PURE__ */ jsx("p", { className: "font-headline text-headline-lg text-on-surface tabular-nums", children: summary.metrics.totalSubscribers })
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-6", children: [
            /* @__PURE__ */ jsxs("div", { className: "border border-outline-variant p-6", children: [
              /* @__PURE__ */ jsx("h2", { className: "font-headline text-headline-sm text-on-surface mb-4 pb-3 border-b border-outline-variant/60", children: "Revenue by Department" }),
              /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-4", children: [
                /* @__PURE__ */ jsxs("div", { children: [
                  /* @__PURE__ */ jsxs("div", { className: "flex justify-between font-body text-body-md mb-1.5", children: [
                    /* @__PURE__ */ jsx("span", { children: "Womenswear" }),
                    /* @__PURE__ */ jsx("span", { className: "tabular-nums font-medium", children: formatCurrency(summary.revenueByDepartment.women) })
                  ] }),
                  /* @__PURE__ */ jsx("div", { className: "h-2 bg-surface-container", children: /* @__PURE__ */ jsx(
                    "div",
                    {
                      className: "h-full bg-primary",
                      style: {
                        width: `${summary.metrics.totalRevenue > 0 ? Math.round(
                          summary.revenueByDepartment.women / summary.metrics.totalRevenue * 100
                        ) : 0}%`
                      }
                    }
                  ) })
                ] }),
                /* @__PURE__ */ jsxs("div", { children: [
                  /* @__PURE__ */ jsxs("div", { className: "flex justify-between font-body text-body-md mb-1.5", children: [
                    /* @__PURE__ */ jsx("span", { children: "Menswear" }),
                    /* @__PURE__ */ jsx("span", { className: "tabular-nums font-medium", children: formatCurrency(summary.revenueByDepartment.men) })
                  ] }),
                  /* @__PURE__ */ jsx("div", { className: "h-2 bg-surface-container", children: /* @__PURE__ */ jsx(
                    "div",
                    {
                      className: "h-full bg-secondary",
                      style: {
                        width: `${summary.metrics.totalRevenue > 0 ? Math.round(
                          summary.revenueByDepartment.men / summary.metrics.totalRevenue * 100
                        ) : 0}%`
                      }
                    }
                  ) })
                ] })
              ] })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "border border-outline-variant p-6", children: [
              /* @__PURE__ */ jsx("h2", { className: "font-headline text-headline-sm text-on-surface mb-4 pb-3 border-b border-outline-variant/60", children: "Low Stock Alerts" }),
              summary.lowStockProducts.length === 0 ? /* @__PURE__ */ jsx("p", { className: "font-body text-body-md text-on-surface-variant", children: "All catalog pieces have healthy inventory levels." }) : /* @__PURE__ */ jsx("div", { className: "flex flex-col divide-y divide-outline-variant/50", children: summary.lowStockProducts.map((p) => /* @__PURE__ */ jsxs(
                "div",
                {
                  className: "py-2.5 flex items-center justify-between gap-4",
                  children: [
                    /* @__PURE__ */ jsxs("div", { children: [
                      /* @__PURE__ */ jsx("p", { className: "font-title text-title-md text-on-surface", children: p.name }),
                      /* @__PURE__ */ jsxs("p", { className: "font-body text-body-sm text-on-surface-variant", children: [
                        p.department === "women" ? "Women" : "Men",
                        " \xB7 ",
                        p.subtitle
                      ] })
                    ] }),
                    /* @__PURE__ */ jsxs("span", { className: "font-mono text-mono-md text-error tabular-nums", children: [
                      p.stock ?? 0,
                      " left"
                    ] })
                  ]
                },
                p.id
              )) })
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "border border-outline-variant", children: [
            /* @__PURE__ */ jsxs("div", { className: "px-6 py-4 border-b border-outline-variant flex items-center justify-between", children: [
              /* @__PURE__ */ jsx("h2", { className: "font-headline text-headline-sm text-on-surface", children: "Recent Orders" }),
              /* @__PURE__ */ jsx(
                "button",
                {
                  type: "button",
                  onClick: () => setActiveTab("orders"),
                  className: "font-label text-label-sm uppercase tracking-wider text-secondary underline underline-offset-4 hover:text-on-surface",
                  children: "Manage All Orders"
                }
              )
            ] }),
            /* @__PURE__ */ jsx("div", { className: "overflow-x-auto", children: /* @__PURE__ */ jsxs("table", { className: "w-full text-left border-collapse", children: [
              /* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsxs("tr", { className: "border-b border-outline-variant bg-surface-container-low font-label text-label-sm uppercase tracking-wider text-on-surface-variant", children: [
                /* @__PURE__ */ jsx("th", { className: "py-3 px-4", children: "Order" }),
                /* @__PURE__ */ jsx("th", { className: "py-3 px-4", children: "Client" }),
                /* @__PURE__ */ jsx("th", { className: "py-3 px-4", children: "Status" }),
                /* @__PURE__ */ jsx("th", { className: "py-3 px-4 text-right", children: "Total" })
              ] }) }),
              /* @__PURE__ */ jsx("tbody", { className: "divide-y divide-outline-variant/60 font-body text-body-md", children: summary.recentOrders.map((order) => /* @__PURE__ */ jsxs(
                "tr",
                {
                  className: "hover:bg-surface-container-low/60 transition-colors",
                  children: [
                    /* @__PURE__ */ jsx("td", { className: "py-3 px-4 font-mono text-mono-md", children: order.orderNumber }),
                    /* @__PURE__ */ jsxs("td", { className: "py-3 px-4", children: [
                      /* @__PURE__ */ jsx("p", { className: "text-on-surface", children: order.customerName }),
                      /* @__PURE__ */ jsx("p", { className: "text-body-sm text-on-surface-variant", children: order.customerEmail })
                    ] }),
                    /* @__PURE__ */ jsx("td", { className: "py-3 px-4 capitalize text-secondary font-medium", children: order.status }),
                    /* @__PURE__ */ jsx("td", { className: "py-3 px-4 text-right tabular-nums", children: formatCurrency(order.total) })
                  ]
                },
                order.id
              )) })
            ] }) })
          ] })
        ] }),
        activeTab === "catalog" && /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-6", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex flex-col sm:flex-row sm:items-center justify-between gap-4", children: [
            /* @__PURE__ */ jsx(
              "input",
              {
                type: "search",
                value: catalogSearch,
                onChange: (e) => setCatalogSearch(e.target.value),
                placeholder: "Filter pieces by name, color, or category...",
                className: "flex-1 bg-surface-container-lowest border border-outline-variant rounded-sm px-4 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
              }
            ),
            /* @__PURE__ */ jsx("div", { className: "flex items-center gap-2", children: ["all", "women", "men"].map((dept) => /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                onClick: () => setCatalogDept(dept),
                className: `px-4 py-2 font-label text-label-sm uppercase tracking-wider border transition-colors ${catalogDept === dept ? "bg-primary text-on-primary border-primary" : "border-outline-variant text-on-surface hover:border-primary"}`,
                children: dept
              },
              dept
            )) })
          ] }),
          /* @__PURE__ */ jsx("div", { className: "border border-outline-variant overflow-x-auto", children: /* @__PURE__ */ jsxs("table", { className: "w-full text-left border-collapse", children: [
            /* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsxs("tr", { className: "border-b border-outline-variant bg-surface-container-low font-label text-label-sm uppercase tracking-wider text-on-surface-variant", children: [
              /* @__PURE__ */ jsx("th", { className: "py-3 px-4", children: "Piece" }),
              /* @__PURE__ */ jsx("th", { className: "py-3 px-4", children: "Department" }),
              /* @__PURE__ */ jsx("th", { className: "py-3 px-4 text-right", children: "Stock" }),
              /* @__PURE__ */ jsx("th", { className: "py-3 px-4 text-right", children: "Price" }),
              /* @__PURE__ */ jsx("th", { className: "py-3 px-4 text-right", children: "Actions" })
            ] }) }),
            /* @__PURE__ */ jsx("tbody", { className: "divide-y divide-outline-variant/60 font-body text-body-md", children: filteredProducts.map((product) => /* @__PURE__ */ jsxs(
              "tr",
              {
                className: "hover:bg-surface-container-low/60 transition-colors",
                children: [
                  /* @__PURE__ */ jsx("td", { className: "py-3 px-4", children: /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3", children: [
                    /* @__PURE__ */ jsx("div", { className: "w-10 h-12 bg-surface-container shrink-0 overflow-hidden", children: /* @__PURE__ */ jsx(
                      EditorialImage,
                      {
                        src: product.image,
                        alt: product.name,
                        className: "w-full h-full object-cover"
                      }
                    ) }),
                    /* @__PURE__ */ jsxs("div", { children: [
                      /* @__PURE__ */ jsx("p", { className: "font-title text-title-md text-on-surface", children: product.name }),
                      /* @__PURE__ */ jsxs("p", { className: "text-body-sm text-on-surface-variant", children: [
                        product.subtitle,
                        " \xB7 ",
                        product.categoryLabel
                      ] })
                    ] })
                  ] }) }),
                  /* @__PURE__ */ jsx("td", { className: "py-3 px-4 capitalize", children: product.department }),
                  /* @__PURE__ */ jsx(
                    "td",
                    {
                      className: `py-3 px-4 text-right tabular-nums ${(product.stock ?? 0) <= 8 ? "text-error font-medium" : ""}`,
                      children: product.stock ?? 0
                    }
                  ),
                  /* @__PURE__ */ jsx("td", { className: "py-3 px-4 text-right tabular-nums", children: formatCurrency(product.price) }),
                  /* @__PURE__ */ jsx("td", { className: "py-3 px-4 text-right", children: /* @__PURE__ */ jsxs("div", { className: "inline-flex items-center gap-3", children: [
                    /* @__PURE__ */ jsx(
                      "button",
                      {
                        type: "button",
                        onClick: () => openEditModal(product),
                        className: "font-label text-label-sm uppercase tracking-wider text-on-surface underline underline-offset-4 hover:text-secondary",
                        children: "Edit"
                      }
                    ),
                    confirmDeleteProductId === product.id ? /* @__PURE__ */ jsxs(Fragment, { children: [
                      /* @__PURE__ */ jsx(
                        "button",
                        {
                          type: "button",
                          onClick: () => handleDeleteProduct(product.id),
                          className: "font-label text-label-sm uppercase tracking-wider text-error font-medium underline underline-offset-4",
                          children: "Confirm"
                        }
                      ),
                      /* @__PURE__ */ jsx(
                        "button",
                        {
                          type: "button",
                          onClick: () => setConfirmDeleteProductId(null),
                          className: "font-label text-label-sm uppercase tracking-wider text-on-surface-variant underline underline-offset-4",
                          children: "Cancel"
                        }
                      )
                    ] }) : /* @__PURE__ */ jsx(
                      "button",
                      {
                        type: "button",
                        onClick: () => setConfirmDeleteProductId(product.id),
                        className: "font-label text-label-sm uppercase tracking-wider text-error underline underline-offset-4",
                        children: "Delete"
                      }
                    )
                  ] }) })
                ]
              },
              product.id
            )) })
          ] }) })
        ] }),
        activeTab === "orders" && /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-6", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center gap-2", children: [
            /* @__PURE__ */ jsxs(
              "button",
              {
                type: "button",
                onClick: () => setOrderStatusFilter("all"),
                className: `px-4 py-2 font-label text-label-sm uppercase tracking-wider border transition-colors ${orderStatusFilter === "all" ? "bg-primary text-on-primary border-primary" : "border-outline-variant text-on-surface hover:border-primary"}`,
                children: [
                  "All (",
                  orders.length,
                  ")"
                ]
              }
            ),
            ORDER_STATUS_OPTIONS.map((opt) => /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                onClick: () => setOrderStatusFilter(opt.value),
                className: `px-4 py-2 font-label text-label-sm uppercase tracking-wider border transition-colors ${orderStatusFilter === opt.value ? "bg-primary text-on-primary border-primary" : "border-outline-variant text-on-surface hover:border-primary"}`,
                children: opt.label
              },
              opt.value
            ))
          ] }),
          /* @__PURE__ */ jsx("div", { className: "border border-outline-variant overflow-x-auto", children: /* @__PURE__ */ jsxs("table", { className: "w-full text-left border-collapse", children: [
            /* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsxs("tr", { className: "border-b border-outline-variant bg-surface-container-low font-label text-label-sm uppercase tracking-wider text-on-surface-variant", children: [
              /* @__PURE__ */ jsx("th", { className: "py-3 px-4", children: "Order" }),
              /* @__PURE__ */ jsx("th", { className: "py-3 px-4", children: "Customer" }),
              /* @__PURE__ */ jsx("th", { className: "py-3 px-4", children: "Date" }),
              /* @__PURE__ */ jsx("th", { className: "py-3 px-4", children: "Status" }),
              /* @__PURE__ */ jsx("th", { className: "py-3 px-4 text-right", children: "Total" }),
              /* @__PURE__ */ jsx("th", { className: "py-3 px-4 text-right", children: "Dossier" })
            ] }) }),
            /* @__PURE__ */ jsx("tbody", { className: "divide-y divide-outline-variant/60 font-body text-body-md", children: filteredOrders.map((order) => /* @__PURE__ */ jsxs(
              "tr",
              {
                className: "hover:bg-surface-container-low/60 transition-colors",
                children: [
                  /* @__PURE__ */ jsx("td", { className: "py-3 px-4 font-mono text-mono-md", children: order.orderNumber }),
                  /* @__PURE__ */ jsxs("td", { className: "py-3 px-4", children: [
                    /* @__PURE__ */ jsx("p", { className: "text-on-surface", children: order.customerName }),
                    /* @__PURE__ */ jsx("p", { className: "text-body-sm text-on-surface-variant", children: order.customerEmail })
                  ] }),
                  /* @__PURE__ */ jsx("td", { className: "py-3 px-4 text-body-sm text-on-surface-variant tabular-nums", children: new Date(order.createdAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric"
                  }) }),
                  /* @__PURE__ */ jsx("td", { className: "py-3 px-4", children: /* @__PURE__ */ jsx(
                    "select",
                    {
                      "aria-label": `Update status for ${order.orderNumber}`,
                      value: order.status,
                      onChange: (e) => handleUpdateOrderStatus(
                        order.id,
                        e.target.value
                      ),
                      className: "bg-surface-container-lowest border border-outline-variant rounded-sm px-2.5 py-1.5 font-body text-body-sm text-on-surface focus:border-primary focus:outline-none",
                      children: ORDER_STATUS_OPTIONS.map((opt) => /* @__PURE__ */ jsx("option", { value: opt.value, children: opt.label }, opt.value))
                    }
                  ) }),
                  /* @__PURE__ */ jsx("td", { className: "py-3 px-4 text-right tabular-nums", children: formatCurrency(order.total) }),
                  /* @__PURE__ */ jsx("td", { className: "py-3 px-4 text-right", children: /* @__PURE__ */ jsx(
                    "button",
                    {
                      type: "button",
                      onClick: () => setSelectedOrder(order),
                      className: "font-label text-label-sm uppercase tracking-wider text-on-surface underline underline-offset-4 hover:text-secondary",
                      children: "Inspect"
                    }
                  ) })
                ]
              },
              order.id
            )) })
          ] }) }),
          selectedOrder && /* @__PURE__ */ jsxs("div", { className: "bg-surface-container-low border border-outline-variant p-6", children: [
            /* @__PURE__ */ jsxs("div", { className: "flex items-start justify-between gap-4 pb-4 border-b border-outline-variant mb-4", children: [
              /* @__PURE__ */ jsxs("div", { children: [
                /* @__PURE__ */ jsx("p", { className: "font-mono text-mono-md text-on-surface", children: selectedOrder.orderNumber }),
                /* @__PURE__ */ jsxs("p", { className: "font-body text-body-sm text-on-surface-variant", children: [
                  selectedOrder.customerName,
                  " \xB7 ",
                  selectedOrder.shippingAddress.street,
                  ",",
                  " ",
                  selectedOrder.shippingAddress.city,
                  ",",
                  " ",
                  selectedOrder.shippingAddress.state,
                  " ",
                  selectedOrder.shippingAddress.postalCode
                ] })
              ] }),
              /* @__PURE__ */ jsx(
                "button",
                {
                  type: "button",
                  onClick: () => setSelectedOrder(null),
                  className: "font-label text-label-sm uppercase underline",
                  children: "Close"
                }
              )
            ] }),
            /* @__PURE__ */ jsx("div", { className: "flex flex-col gap-3", children: selectedOrder.items.map((item, idx) => /* @__PURE__ */ jsxs(
              "div",
              {
                className: "flex justify-between text-body-md",
                children: [
                  /* @__PURE__ */ jsxs("span", { children: [
                    item.name,
                    " (",
                    item.color,
                    ", Size ",
                    item.size,
                    ") \xD7 ",
                    item.quantity
                  ] }),
                  /* @__PURE__ */ jsx("span", { className: "tabular-nums", children: formatCurrency(item.price * item.quantity) })
                ]
              },
              `${selectedOrder.id}-detail-${idx}`
            )) })
          ] })
        ] }),
        activeTab === "customers" && /* @__PURE__ */ jsx("div", { className: "border border-outline-variant overflow-x-auto", children: customers.length === 0 ? /* @__PURE__ */ jsxs("div", { className: "p-10 text-center", children: [
          /* @__PURE__ */ jsx("p", { className: "font-headline text-headline-sm text-on-surface mb-1", children: "No Registered Customer Accounts Yet" }),
          /* @__PURE__ */ jsx("p", { className: "font-body text-body-md text-on-surface-variant", children: "Customer profiles appear here once visitors register an account." })
        ] }) : /* @__PURE__ */ jsxs("table", { className: "w-full text-left border-collapse", children: [
          /* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsxs("tr", { className: "border-b border-outline-variant bg-surface-container-low font-label text-label-sm uppercase tracking-wider text-on-surface-variant", children: [
            /* @__PURE__ */ jsx("th", { className: "py-3 px-4", children: "Client" }),
            /* @__PURE__ */ jsx("th", { className: "py-3 px-4", children: "Role" }),
            /* @__PURE__ */ jsx("th", { className: "py-3 px-4", children: "Joined" }),
            /* @__PURE__ */ jsx("th", { className: "py-3 px-4 text-right", children: "Orders" }),
            /* @__PURE__ */ jsx("th", { className: "py-3 px-4 text-right", children: "Lifetime Spend" })
          ] }) }),
          /* @__PURE__ */ jsx("tbody", { className: "divide-y divide-outline-variant/60 font-body text-body-md", children: customers.map((c) => /* @__PURE__ */ jsxs("tr", { children: [
            /* @__PURE__ */ jsxs("td", { className: "py-3 px-4", children: [
              /* @__PURE__ */ jsx("p", { className: "text-on-surface", children: c.name }),
              /* @__PURE__ */ jsx("p", { className: "text-body-sm text-on-surface-variant", children: c.email })
            ] }),
            /* @__PURE__ */ jsx("td", { className: "py-3 px-4 capitalize", children: c.role }),
            /* @__PURE__ */ jsx("td", { className: "py-3 px-4 text-body-sm text-on-surface-variant tabular-nums", children: new Date(c.createdAt).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric"
            }) }),
            /* @__PURE__ */ jsx("td", { className: "py-3 px-4 text-right tabular-nums", children: c.orderCount }),
            /* @__PURE__ */ jsx("td", { className: "py-3 px-4 text-right tabular-nums", children: formatCurrency(c.totalSpent) })
          ] }, c.id)) })
        ] }) }),
        activeTab === "subscribers" && /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-4", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex justify-between items-center", children: [
            /* @__PURE__ */ jsx("p", { className: "font-body text-body-md text-on-surface-variant", children: "Private client list members receiving seasonal lookbooks." }),
            /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                onClick: exportSubscribersCsv,
                className: "px-4 py-2 border border-outline-variant font-label text-label-sm uppercase tracking-wider text-on-surface hover:border-primary",
                children: "Download CSV"
              }
            )
          ] }),
          /* @__PURE__ */ jsx("div", { className: "border border-outline-variant overflow-x-auto", children: /* @__PURE__ */ jsxs("table", { className: "w-full text-left border-collapse", children: [
            /* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsxs("tr", { className: "border-b border-outline-variant bg-surface-container-low font-label text-label-sm uppercase tracking-wider text-on-surface-variant", children: [
              /* @__PURE__ */ jsx("th", { className: "py-3 px-4", children: "Email Address" }),
              /* @__PURE__ */ jsx("th", { className: "py-3 px-4", children: "Subscribed" }),
              /* @__PURE__ */ jsx("th", { className: "py-3 px-4 text-right", children: "Action" })
            ] }) }),
            /* @__PURE__ */ jsx("tbody", { className: "divide-y divide-outline-variant/60 font-body text-body-md", children: subscribers.map((sub) => /* @__PURE__ */ jsxs("tr", { children: [
              /* @__PURE__ */ jsx("td", { className: "py-3 px-4", children: sub.email }),
              /* @__PURE__ */ jsx("td", { className: "py-3 px-4 text-body-sm text-on-surface-variant tabular-nums", children: new Date(sub.createdAt).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric"
              }) }),
              /* @__PURE__ */ jsx("td", { className: "py-3 px-4 text-right", children: confirmDeleteSubscriberId === sub.id ? /* @__PURE__ */ jsxs("div", { className: "inline-flex items-center gap-3", children: [
                /* @__PURE__ */ jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => handleDeleteSubscriber(sub.id),
                    className: "font-label text-label-sm uppercase tracking-wider text-error font-medium underline underline-offset-4",
                    children: "Confirm"
                  }
                ),
                /* @__PURE__ */ jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => setConfirmDeleteSubscriberId(null),
                    className: "font-label text-label-sm uppercase tracking-wider text-on-surface-variant underline underline-offset-4",
                    children: "Cancel"
                  }
                )
              ] }) : /* @__PURE__ */ jsx(
                "button",
                {
                  type: "button",
                  onClick: () => setConfirmDeleteSubscriberId(sub.id),
                  className: "font-label text-label-sm uppercase tracking-wider text-error underline underline-offset-4",
                  children: "Remove"
                }
              ) })
            ] }, sub.id)) })
          ] }) })
        ] })
      ] })
    ] }),
    productModalOpen && /* @__PURE__ */ jsx(
      "div",
      {
        className: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary/60",
        role: "dialog",
        "aria-modal": "true",
        "aria-label": editingProductId ? "Edit Piece" : "Add New Piece",
        onClick: () => setProductModalOpen(false),
        children: /* @__PURE__ */ jsxs(
          "div",
          {
            className: "w-full max-w-xl max-h-[90vh] overflow-y-auto bg-surface border border-outline-variant p-6 sm:p-8 shadow-2xl",
            onClick: (e) => e.stopPropagation(),
            children: [
              /* @__PURE__ */ jsxs("div", { className: "flex items-start justify-between gap-4 pb-4 border-b border-outline-variant mb-6", children: [
                /* @__PURE__ */ jsx("h2", { className: "font-headline text-headline-md text-on-surface", children: editingProductId ? "Edit Atelier Piece" : "Add New Piece" }),
                /* @__PURE__ */ jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => setProductModalOpen(false),
                    "aria-label": "Close modal",
                    className: "w-9 h-9 inline-flex items-center justify-center text-on-surface hover:text-secondary",
                    children: /* @__PURE__ */ jsx("span", { className: "material-symbols-outlined text-title-lg", "aria-hidden": "true", children: "close" })
                  }
                )
              ] }),
              /* @__PURE__ */ jsxs("form", { onSubmit: handleSaveProduct, className: "flex flex-col gap-4", children: [
                /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-4", children: [
                  /* @__PURE__ */ jsxs("label", { className: "flex flex-col gap-1.5", children: [
                    /* @__PURE__ */ jsx("span", { className: "font-label text-label-sm uppercase tracking-wider", children: "Name" }),
                    /* @__PURE__ */ jsx(
                      "input",
                      {
                        type: "text",
                        required: true,
                        value: productForm.name,
                        onChange: (e) => setProductForm({ ...productForm, name: e.target.value }),
                        className: "bg-surface-container-lowest border border-outline-variant rounded-sm px-3 py-2 font-body text-body-md focus:border-primary focus:outline-none"
                      }
                    )
                  ] }),
                  /* @__PURE__ */ jsxs("label", { className: "flex flex-col gap-1.5", children: [
                    /* @__PURE__ */ jsx("span", { className: "font-label text-label-sm uppercase tracking-wider", children: "Color / Subtitle" }),
                    /* @__PURE__ */ jsx(
                      "input",
                      {
                        type: "text",
                        required: true,
                        value: productForm.subtitle,
                        onChange: (e) => setProductForm({ ...productForm, subtitle: e.target.value }),
                        className: "bg-surface-container-lowest border border-outline-variant rounded-sm px-3 py-2 font-body text-body-md focus:border-primary focus:outline-none"
                      }
                    )
                  ] })
                ] }),
                /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 sm:grid-cols-4 gap-4", children: [
                  /* @__PURE__ */ jsxs("label", { className: "flex flex-col gap-1.5", children: [
                    /* @__PURE__ */ jsx("span", { className: "font-label text-label-sm uppercase tracking-wider", children: "Department" }),
                    /* @__PURE__ */ jsxs(
                      "select",
                      {
                        value: productForm.department,
                        onChange: (e) => setProductForm({
                          ...productForm,
                          department: e.target.value
                        }),
                        className: "bg-surface-container-lowest border border-outline-variant rounded-sm px-3 py-2 font-body text-body-md focus:border-primary focus:outline-none",
                        children: [
                          /* @__PURE__ */ jsx("option", { value: "women", children: "Women" }),
                          /* @__PURE__ */ jsx("option", { value: "men", children: "Men" })
                        ]
                      }
                    )
                  ] }),
                  /* @__PURE__ */ jsxs("label", { className: "flex flex-col gap-1.5", children: [
                    /* @__PURE__ */ jsx("span", { className: "font-label text-label-sm uppercase tracking-wider", children: "Category" }),
                    /* @__PURE__ */ jsxs(
                      "select",
                      {
                        value: productForm.category,
                        onChange: (e) => setProductForm({
                          ...productForm,
                          category: e.target.value
                        }),
                        className: "bg-surface-container-lowest border border-outline-variant rounded-sm px-3 py-2 font-body text-body-md focus:border-primary focus:outline-none",
                        children: [
                          /* @__PURE__ */ jsx("option", { value: "outerwear", children: "Outerwear" }),
                          /* @__PURE__ */ jsx("option", { value: "tailoring", children: "Tailoring" }),
                          /* @__PURE__ */ jsx("option", { value: "knitwear", children: "Knitwear" }),
                          /* @__PURE__ */ jsx("option", { value: "dresses", children: "Dresses & Silk" }),
                          /* @__PURE__ */ jsx("option", { value: "accessories", children: "Leather Goods" })
                        ]
                      }
                    )
                  ] }),
                  /* @__PURE__ */ jsxs("label", { className: "flex flex-col gap-1.5", children: [
                    /* @__PURE__ */ jsx("span", { className: "font-label text-label-sm uppercase tracking-wider", children: "Price ($)" }),
                    /* @__PURE__ */ jsx(
                      "input",
                      {
                        type: "number",
                        min: "1",
                        step: "0.01",
                        required: true,
                        value: productForm.price,
                        onChange: (e) => setProductForm({ ...productForm, price: e.target.value }),
                        className: "bg-surface-container-lowest border border-outline-variant rounded-sm px-3 py-2 font-body text-body-md tabular-nums focus:border-primary focus:outline-none"
                      }
                    )
                  ] }),
                  /* @__PURE__ */ jsxs("label", { className: "flex flex-col gap-1.5", children: [
                    /* @__PURE__ */ jsx("span", { className: "font-label text-label-sm uppercase tracking-wider", children: "Stock" }),
                    /* @__PURE__ */ jsx(
                      "input",
                      {
                        type: "number",
                        min: "0",
                        required: true,
                        value: productForm.stock,
                        onChange: (e) => setProductForm({ ...productForm, stock: e.target.value }),
                        className: "bg-surface-container-lowest border border-outline-variant rounded-sm px-3 py-2 font-body text-body-md tabular-nums focus:border-primary focus:outline-none"
                      }
                    )
                  ] })
                ] }),
                /* @__PURE__ */ jsxs("label", { className: "flex flex-col gap-1.5", children: [
                  /* @__PURE__ */ jsx("span", { className: "font-label text-label-sm uppercase tracking-wider", children: "Editorial Image Path or URL" }),
                  /* @__PURE__ */ jsx(
                    "input",
                    {
                      type: "text",
                      required: true,
                      placeholder: "/src/assets/images/... or https://...",
                      value: productForm.image,
                      onChange: (e) => setProductForm({ ...productForm, image: e.target.value }),
                      className: "bg-surface-container-lowest border border-outline-variant rounded-sm px-3 py-2 font-body text-body-md focus:border-primary focus:outline-none"
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-4", children: [
                  /* @__PURE__ */ jsxs("label", { className: "flex flex-col gap-1.5", children: [
                    /* @__PURE__ */ jsx("span", { className: "font-label text-label-sm uppercase tracking-wider", children: "Collection Kicker" }),
                    /* @__PURE__ */ jsx(
                      "input",
                      {
                        type: "text",
                        value: productForm.collectionKicker,
                        onChange: (e) => setProductForm({ ...productForm, collectionKicker: e.target.value }),
                        className: "bg-surface-container-lowest border border-outline-variant rounded-sm px-3 py-2 font-body text-body-md focus:border-primary focus:outline-none"
                      }
                    )
                  ] }),
                  /* @__PURE__ */ jsxs("label", { className: "flex flex-col gap-1.5", children: [
                    /* @__PURE__ */ jsx("span", { className: "font-label text-label-sm uppercase tracking-wider", children: "Origin" }),
                    /* @__PURE__ */ jsx(
                      "input",
                      {
                        type: "text",
                        value: productForm.origin,
                        onChange: (e) => setProductForm({ ...productForm, origin: e.target.value }),
                        className: "bg-surface-container-lowest border border-outline-variant rounded-sm px-3 py-2 font-body text-body-md focus:border-primary focus:outline-none"
                      }
                    )
                  ] })
                ] }),
                /* @__PURE__ */ jsxs("label", { className: "flex flex-col gap-1.5", children: [
                  /* @__PURE__ */ jsx("span", { className: "font-label text-label-sm uppercase tracking-wider", children: "Composition & Care" }),
                  /* @__PURE__ */ jsx(
                    "input",
                    {
                      type: "text",
                      value: productForm.composition,
                      onChange: (e) => setProductForm({ ...productForm, composition: e.target.value }),
                      className: "bg-surface-container-lowest border border-outline-variant rounded-sm px-3 py-2 font-body text-body-md focus:border-primary focus:outline-none"
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxs("label", { className: "flex flex-col gap-1.5", children: [
                  /* @__PURE__ */ jsx("span", { className: "font-label text-label-sm uppercase tracking-wider", children: "Description" }),
                  /* @__PURE__ */ jsx(
                    "textarea",
                    {
                      rows: 3,
                      required: true,
                      value: productForm.description,
                      onChange: (e) => setProductForm({ ...productForm, description: e.target.value }),
                      className: "bg-surface-container-lowest border border-outline-variant rounded-sm px-3 py-2 font-body text-body-md focus:border-primary focus:outline-none"
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxs("label", { className: "inline-flex items-center gap-2.5 font-body text-body-md", children: [
                  /* @__PURE__ */ jsx(
                    "input",
                    {
                      type: "checkbox",
                      checked: productForm.isNewArrival,
                      onChange: (e) => setProductForm({ ...productForm, isNewArrival: e.target.checked }),
                      className: "accent-primary"
                    }
                  ),
                  /* @__PURE__ */ jsx("span", { children: "Feature in New Arrivals" })
                ] }),
                modalError && /* @__PURE__ */ jsx(
                  "div",
                  {
                    role: "alert",
                    className: "p-3 bg-error-container text-on-error-container font-body text-body-sm border border-error/20",
                    children: modalError
                  }
                ),
                /* @__PURE__ */ jsxs("div", { className: "flex justify-end gap-3 pt-4 border-t border-outline-variant", children: [
                  /* @__PURE__ */ jsx(
                    "button",
                    {
                      type: "button",
                      onClick: () => setProductModalOpen(false),
                      className: "px-5 py-2.5 border border-outline-variant font-label text-label-sm uppercase tracking-wider",
                      children: "Cancel"
                    }
                  ),
                  /* @__PURE__ */ jsx(
                    "button",
                    {
                      type: "submit",
                      disabled: savingProduct,
                      className: "px-6 py-2.5 bg-primary text-on-primary font-label text-label-sm uppercase tracking-widest hover:bg-primary-container disabled:opacity-60",
                      children: savingProduct ? "Saving..." : "Save Piece"
                    }
                  )
                ] })
              ] })
            ]
          }
        )
      }
    )
  ] });
}
export {
  AdminDashboardPage
};
