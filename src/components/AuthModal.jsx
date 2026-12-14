import { jsx, jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";
function AuthModal({ open, onClose, onAuthSuccess }) {
  const { login, register } = useAuth();
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);
  if (!open) return null;
  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError(null);
    setNotice(null);
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setSubmitting(true);
    try {
      if (mode === "forgot") {
        const res = await api.forgotPassword(email.trim());
        setNotice(res.message);
      } else if (mode === "login") {
        const res = await login(email.trim(), password);
        onAuthSuccess?.(res.wishlistIds);
        setPassword("");
        setShowPassword(false);
        onClose();
      } else {
        await register(name.trim(), email.trim(), password);
        onAuthSuccess?.();
        setPassword("");
        setShowPassword(false);
        onClose();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setSubmitting(false);
    }
  };
  return /* @__PURE__ */ jsx(
    "div",
    {
      className: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary/60",
      role: "dialog",
      "aria-modal": "true",
      "aria-label": mode === "login" ? "Sign In" : mode === "register" ? "Create Account" : "Reset Password",
      onClick: onClose,
      children: /* @__PURE__ */ jsxs(
        "div",
        {
          className: "w-full max-w-md bg-surface border border-outline-variant p-7 sm:p-9 shadow-2xl",
          onClick: (e) => e.stopPropagation(),
          children: [
            /* @__PURE__ */ jsxs("div", { className: "flex items-start justify-between gap-4 pb-4 border-b border-outline-variant mb-6", children: [
              /* @__PURE__ */ jsxs("div", { children: [
                /* @__PURE__ */ jsx("p", { className: "font-label text-label-sm uppercase tracking-widest text-secondary mb-1", children: "StyleNest Client Account" }),
                /* @__PURE__ */ jsx("h2", { className: "font-headline text-headline-md text-on-surface", children: mode === "login" ? "Sign In" : mode === "register" ? "Create Account" : "Reset Password" })
              ] }),
              /* @__PURE__ */ jsx(
                "button",
                {
                  type: "button",
                  onClick: onClose,
                  "aria-label": "Close modal",
                  className: "w-10 h-10 inline-flex items-center justify-center text-on-surface hover:text-secondary",
                  children: /* @__PURE__ */ jsx("span", { className: "material-symbols-outlined text-title-lg", "aria-hidden": "true", children: "close" })
                }
              )
            ] }),
            mode !== "forgot" && /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 border border-outline-variant p-1 mb-6 bg-surface-container-low", children: [
              /* @__PURE__ */ jsx(
                "button",
                {
                  type: "button",
                  onClick: () => switchMode("login"),
                  className: `py-2.5 font-label text-label-sm uppercase tracking-wider transition-colors ${mode === "login" ? "bg-primary text-on-primary" : "text-on-surface-variant hover:text-on-surface"}`,
                  children: "Sign In"
                }
              ),
              /* @__PURE__ */ jsx(
                "button",
                {
                  type: "button",
                  onClick: () => switchMode("register"),
                  className: `py-2.5 font-label text-label-sm uppercase tracking-wider transition-colors ${mode === "register" ? "bg-primary text-on-primary" : "text-on-surface-variant hover:text-on-surface"}`,
                  children: "Create Account"
                }
              )
            ] }),
            error && /* @__PURE__ */ jsx(
              "div",
              {
                role: "alert",
                className: "mb-5 p-3 bg-error-container text-on-error-container font-body text-body-sm border border-error/20",
                children: error
              }
            ),
            notice && /* @__PURE__ */ jsx(
              "div",
              {
                role: "status",
                className: "mb-5 p-3 bg-surface-container-low text-on-surface font-body text-body-sm border border-outline-variant",
                children: notice
              }
            ),
            /* @__PURE__ */ jsxs("form", { onSubmit: handleSubmit, className: "flex flex-col gap-4", children: [
              mode === "register" && /* @__PURE__ */ jsxs("label", { className: "flex flex-col gap-1.5", children: [
                /* @__PURE__ */ jsx("span", { className: "font-label text-label-sm uppercase tracking-wider text-on-surface", children: "Full Name" }),
                /* @__PURE__ */ jsx(
                  "input",
                  {
                    type: "text",
                    required: true,
                    minLength: 2,
                    autoComplete: "name",
                    value: name,
                    onChange: (e) => setName(e.target.value),
                    placeholder: "Claire Dubois",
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
              mode !== "forgot" && /* @__PURE__ */ jsxs("label", { className: "flex flex-col gap-1.5", children: [
                /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-2", children: [
                  /* @__PURE__ */ jsx("span", { className: "font-label text-label-sm uppercase tracking-wider text-on-surface", children: "Password" }),
                  mode === "login" && /* @__PURE__ */ jsx(
                    "button",
                    {
                      type: "button",
                      onClick: () => switchMode("forgot"),
                      className: "font-body text-body-sm text-on-surface-variant underline underline-offset-4 hover:text-on-surface",
                      children: "Forgot password?"
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxs("div", { className: "relative", children: [
                  /* @__PURE__ */ jsx(
                    "input",
                    {
                      type: showPassword ? "text" : "password",
                      required: true,
                      minLength: 8,
                      autoComplete: mode === "login" ? "current-password" : "new-password",
                      value: password,
                      onChange: (e) => setPassword(e.target.value),
                      placeholder: "Minimum 8 characters",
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
                      className: "absolute inset-y-0 right-0 px-3 inline-flex items-center justify-center text-on-surface-variant hover:text-on-surface",
                      children: /* @__PURE__ */ jsx("span", { className: "material-symbols-outlined text-title-md", "aria-hidden": "true", children: showPassword ? "visibility_off" : "visibility" })
                    }
                  )
                ] })
              ] }),
              /* @__PURE__ */ jsx(
                "button",
                {
                  type: "submit",
                  disabled: submitting,
                  className: "mt-2 w-full bg-primary text-on-primary py-3.5 rounded-sm font-label text-label-md uppercase tracking-widest hover:bg-primary-container transition-colors disabled:opacity-60",
                  children: submitting ? "Please Wait..." : mode === "login" ? "Sign In" : mode === "register" ? "Create Account" : "Send Reset Instructions"
                }
              ),
              mode === "forgot" && /* @__PURE__ */ jsx(
                "button",
                {
                  type: "button",
                  onClick: () => switchMode("login"),
                  className: "w-full py-2 font-label text-label-sm uppercase tracking-wider text-on-surface-variant hover:text-on-surface underline underline-offset-4",
                  children: "Back to Sign In"
                }
              )
            ] })
          ]
        }
      )
    }
  );
}
export {
  AuthModal
};
