# StyleNest — Contemporary Luxury Fashion E-Commerce Platform

> **Discover Your Style. Define Your Story.**  
> Full-stack luxury apparel storefront, customer portal, order management backend, and administrator dashboard built with React, TypeScript, Tailwind CSS, Express, Supabase (PostgreSQL + Auth), and Vercel Serverless Functions.

---

## Table of Contents

1. [Overview & Core Features](#overview--core-features)
2. [Tech Stack](#tech-stack)
3. [Project Structure](#project-structure)
4. [Database Schema (Supabase PostgreSQL)](#database-schema-supabase-postgresql)
5. [API Endpoints](#api-endpoints)
6. [Authentication & Security Architecture](#authentication--security-architecture)
7. [Local Development Setup](#local-development-setup)
8. [Deploying to Vercel](#deploying-to-vercel)
9. [Available NPM Scripts](#available-npm-scripts)

---

## Overview & Core Features

### Storefront & Client Experience
- **Editorial Storefront (`#home`)**: Hero campaign, symmetrical 4×2 New Arrivals showcase, Women's & Men's department spotlights, curated collections, and Private Client newsletter subscription.
- **Department & Archive Discovery (`#women`, `#men`, `#search`)**: Category filtering, sorting, and price-range filtering (`All Prices`, `Under $400`, `$400 – $600`, `Over $600`) across 20+ seeded luxury pieces.
- **Product Details (`#product/:id`)**: Multi-angle image gallery, color swatches, interactive size selector with Size & Fit Guide modal, quantity controls, and mobile sticky quick-add bar.
- **Shopping Bag & Wishlist (`#cart`, Wishlist Drawer)**: Persistent shopping bag (starts empty at `BAG (0)` for new sessions) and authenticated server-synced wishlist across devices.
- **Account-Gated Checkout & Order Confirmation (`#checkout`, `#confirmation`)**: Enforces customer sign-up or sign-in prior to order placement, validates inventory and pricing server-side, deducts stock, and issues an itemized order receipt.
- **Client Account & Order Tracking (`#account`)**: Displays authenticated client order history plus public order lookup by order number (with or without `#` prefix) and email address.
- **Atelier, Legal & Custom 404 Pages (`#about`, `#contact`, `#privacy`, `#terms`, fallback 404)**: Complete brand story, concierge contact form, Privacy Policy, Terms of Service, and branded 404 route handling for both path and hash URLs.
- **Responsive Design**: Adaptive mobile drawer up to `1024px` (`lg:`) to eliminate tablet header clipping, `>=44px` mobile touch targets, compressed progressive JPEGs (~2.2 MB total), and lazy image loading below the fold.

### Operations & Admin Dashboard (`#admin`)
- **First-Run Claim or Passcode Access**: Secure administrator onboarding via first-run owner account creation (`/api/admin/claim`) or server-side `ADMIN_PASSCODE`.
- **Live KPI Overview**: Total revenue, order volume, catalog inventory count, low-stock alerts (`<= 8` units), department revenue split, and subscriber metrics.
- **Full CRUD Management**: Create/edit/delete catalog garments, filter and update order statuses (`confirmed`, `preparing`, `shipped`, `delivered`, `cancelled`), inspect customer spend profiles, and export newsletter subscribers to CSV.

---

## Tech Stack

### Frontend
| Technology | Version / Details | Purpose |
| :--- | :--- | :--- |
| **React** | `^19.0.1` | Component-based UI architecture with Context API & hooks |
| **TypeScript** | `^7.0.2` | Strict static typing across client, shared models, and server |
| **Vite** | `^8.3.0` (`@vitejs/plugin-react ^6.1.1`) | Fast dev middleware, production bundling, and static asset copying |
| **Tailwind CSS** | `^4.3.3` (`@tailwindcss/vite`) | Utility-first styling, responsive grid layouts, and design tokens |
| **Lucide React** | `^0.546.0` | Crisp UI iconography alongside Material Symbols Outlined |
| **Motion** | `^12.23.24` | Subtle editorial transitions and interactive drawer/modal motion |
| **Typography** | Google Fonts | `Crimson Pro` (display/editorial serif), `Commissioner` (body/UI sans), `Source Code Pro` (monospace receipts & order IDs) |

### Backend & API
| Technology | Version / Details | Purpose |
| :--- | :--- | :--- |
| **Node.js** | ESM (`"type": "module"`) | Server runtime using native `node:crypto`, `node:fs`, `node:path` |
| **Express** | `^4.21.2` | REST API server, Vite dev middleware host, and Vercel serverless handler |
| **tsx** | `^4.21.0` | TypeScript execution for local development (`npm run dev`) |
| **dotenv** | `^17.2.3` | Environment configuration loading |
| **ImageMagick** | Build-time CLI optimization | Progressive JPEG optimization & multi-resolution favicon generation |

### Database, Auth & Storage
| Technology | Details | Purpose |
| :--- | :--- | :--- |
| **Supabase PostgreSQL** | `@supabase/supabase-js ^2.119.2` | Primary relational database for products, users, orders, wishlists, newsletter subscribers, and app settings with Row Level Security (RLS) enabled |
| **Supabase Auth** | Admin User Sync | Registers storefront customers in Supabase Auth (`auth.admin.createUser`) alongside `public.users` |
| **Local JSON Fallback** | `.data/stylenest-store.json` | Automatic zero-config local persistence when `SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY` are not configured |

### Deployment & Infrastructure
| Technology | Details | Purpose |
| :--- | :--- | :--- |
| **Vercel** | `@vercel/node` + Static Dist | Serves Vite production build (`dist/`) and Express API routes via `api/[...path].ts`, `api/auth/[...path].ts`, `api/orders/[...path].ts`, `api/admin/[...path].ts` |
| **vercel.json** | Rewrites & Headers | SPA fallback routing for direct URLs, immutable asset caching, and HTTP security headers |

---

## Project Structure

```text
StyleNest/
├── api/                          # Vercel Serverless Function entrypoints wrapping Express app
│   ├── [...path].ts              # General /api/* handler
│   ├── admin/[...path].ts        # /api/admin/* handler
│   ├── auth/[...path].ts         # /api/auth/* handler
│   └── orders/[...path].ts       # /api/orders/* handler
├── public/
│   ├── favicon.ico               # Multi-size desktop browser icon
│   └── favicon.svg               # Vector StyleNest monogram icon
├── src/
│   ├── assets/images/            # 21 optimized local JPEG editorial product & banner photos
│   ├── components/
│   │   ├── AuthModal.tsx         # Sign-in / Sign-up modal with visibility toggle & autoComplete
│   │   ├── EditorialImage.tsx    # Lazy-loaded editorial image frame with fallback styling
│   │   ├── Footer.tsx            # Semantic navigation footer, legal links & concierge info
│   │   ├── Navbar.tsx            # Responsive header (drawer below 1024px), search & bag counter
│   │   ├── ProductCard.tsx       # Semantic product card with wishlist toggle & quick-add
│   │   ├── SizeGuideModal.tsx    # Garment sizing reference modal
│   │   └── WishlistDrawer.tsx    # Slide-out curated wishlist drawer
│   ├── context/
│   │   └── AuthContext.tsx       # Cookie-backed session hydration, auth actions & profile sync
│   ├── data/
│   │   └── catalog.ts            # Initial client catalog data & currency formatting
│   ├── lib/
│   │   └── api.ts                # Fetch client (cookie credentials + X-Requested-With CSRF header)
│   ├── pages/
│   │   ├── AccountPage.tsx       # Client account history & order lookup
│   │   ├── AdminDashboardPage.tsx# Owner console (KPIs, Catalog, Orders, Customers, Subscribers)
│   │   ├── AtelierInfoPage.tsx   # Brand story (#about), concierge form (#contact) & custom 404
│   │   ├── CheckoutPage.tsx      # 2-step account-gated shipping & payment checkout
│   │   ├── CollectionPage.tsx    # Women's & Men's collection browser with category/sort/price filters
│   │   ├── HomePage.tsx          # Editorial homepage, New Arrivals grid & newsletter signup
│   │   ├── LegalPage.tsx         # Privacy Policy (#privacy) & Terms of Service (#terms)
│   │   ├── OrderConfirmationPage.tsx # Itemized order confirmation receipt
│   │   ├── ProductDetailsPage.tsx# Product gallery, color/size selection & mobile sticky add bar
│   │   ├── SearchResultsPage.tsx # Catalog archive search with department & price filters
│   │   └── ShoppingCartPage.tsx  # Bag item management & order summary
│   ├── server/
│   │   ├── auth.ts               # HMAC-SHA256 tokens, scrypt hashing, HttpOnly cookies & CSRF check
│   │   ├── db.ts                 # Dual-mode data layer (Supabase PostgreSQL + local JSON fallback)
│   │   ├── seed.ts               # 20 seeded garments, sample orders & subscribers
│   │   └── types.ts              # Backend data models
│   ├── types/
│   │   └── store.ts              # Frontend & API TypeScript interfaces
│   ├── App.tsx                   # Path/hash SPA router, cart/wishlist state & layout shell
│   ├── index.css                 # Tailwind CSS import & custom theme tokens
│   ├── main.tsx                  # React root mount
│   └── vite-env.d.ts             # Client CSS & asset module declarations
├── supabase/
│   └── schema.sql                # Complete PostgreSQL schema, indexes & RLS policies
├── server.ts                     # Express API server, security headers & Vite/static serving
├── index.html                    # Entry HTML with fonts, favicons & SEO/OpenGraph metadata
├── package.json                  # Dependencies & npm scripts
├── tsconfig.json                 # TypeScript configuration (shared cleanly with Vercel Node)
├── vercel.json                   # Vercel SPA rewrites, asset cache rules & security headers
├── vite.config.ts                # Vite + Tailwind v4 plugin & dist asset copy hook
└── .env.example                  # Required environment variable template
```

---

## Database Schema (Supabase PostgreSQL)

Defined in [`supabase/schema.sql`](supabase/schema.sql) with Row Level Security (RLS) enabled across all tables:

- **`public.products`**: Catalog pieces (`id`, `name`, `subtitle`, `department`, `category`, `category_label`, `price`, `stock`, `is_new_arrival`, `is_featured`, `collection_kicker`, `description`, `composition`, `origin`, `image`, `gallery`, `colors`, `sizes`, `default_size`).
- **`public.users`**: Registered customers and administrators (`id`, `email`, `name`, `role`, `password_hash`, `created_at`).
- **`public.orders`**: Customer orders (`id`, `order_number`, `user_id`, `customer_email`, `customer_name`, `shipping_address`, `items`, `subtotal`, `shipping_fee`, `total`, `status`, `estimated_delivery`).
- **`public.wishlists`**: Per-user saved product IDs (`user_id`, `product_ids`, `updated_at`).
- **`public.newsletter_subscribers`**: Newsletter signups (`id`, `email`, `created_at`).
- **`public.app_settings`**: Tracks first-run admin bootstrap configuration.

---

## API Endpoints

### Public & Storefront Routes
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Service health check & active storage mode (`supabase` or `local`) |
| `GET` | `/api/products` | List catalog products (supports `?department=`, `?category=`, `?search=`) |
| `GET` | `/api/products/:id` | Fetch single product details |
| `POST` | `/api/newsletter` | Subscribe an email to the Private Client List |
| `GET` | `/api/orders/lookup` | Lookup order status & receipt by `orderNumber` + `email` (or matching logged-in user) |

### Authentication & Customer Routes
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Register a customer account (hashes password, syncs Supabase Auth, sets `sn_session` cookie) |
| `POST` | `/api/auth/login` | Sign in with email & password (validates email format & sets `sn_session` cookie) |
| `POST` | `/api/auth/logout` | Clears the `sn_session` `HttpOnly` cookie |
| `GET` | `/api/auth/me` | Hydrates current user, order history, and wishlist from `HttpOnly` cookie / Bearer token |
| `POST` | `/api/orders` | Authenticated order placement with server-verified pricing & inventory deduction |
| `PUT` | `/api/wishlist` | Persist user's saved product IDs |

### Administrator Routes (`requireAdmin`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/admin/status` | Checks whether admin account is claimed or `ADMIN_PASSCODE` is configured |
| `POST` | `/api/admin/claim` | First-run owner registration (disabled once claimed or if `ADMIN_PASSCODE` is set) |
| `POST` | `/api/admin/login` | Sign in as administrator |
| `GET` | `/api/admin/dashboard` | Returns KPI metrics, department revenue split, low-stock items, and recent orders |
| `GET` | `/api/admin/products` | List full catalog inventory for admin |
| `POST` | `/api/admin/products` | Create a new catalog piece |
| `PATCH` | `/api/admin/products/:id` | Update product details, pricing, stock, or featured status |
| `DELETE` | `/api/admin/products/:id` | Remove a catalog piece |
| `GET` | `/api/admin/orders` | List all orders |
| `PATCH` | `/api/admin/orders/:id` | Update order fulfillment status |
| `GET` | `/api/admin/customers` | List registered customers with order counts & lifetime spend |
| `GET` | `/api/admin/subscribers` | List newsletter subscribers |
| `DELETE` | `/api/admin/subscribers/:id` | Remove a newsletter subscriber |

---

## Authentication & Security Architecture

- **Persistent `HttpOnly` Sessions**: Sign-in, registration, and admin authentication issue an HMAC-SHA256 signed `sn_session` cookie (`HttpOnly`; `SameSite=Lax` locally, `Secure; SameSite=None; Partitioned` over HTTPS/Vercel). No session tokens are stored in `localStorage`.
- **Password Security**: User passwords are salted (`16` random bytes) and hashed via `crypto.scryptSync` with constant-time comparison (`crypto.timingSafeEqual`).
- **CSRF Protection**: State-changing cookie-authenticated requests (`POST`, `PUT`, `PATCH`, `DELETE`) require either `X-Requested-With` or a matching same-origin `Origin` header.
- **HTTP Hardening**: `X-Powered-By` is disabled; `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `Content-Security-Policy`, and `X-Frame-Options: SAMEORIGIN` (in production/Vercel) are applied across responses.
- **Server-Authoritative Pricing**: Checkout totals, shipping fees (complimentary at `$250+`, otherwise `$25`), and stock deductions are calculated and validated exclusively on the server.

---

## Local Development Setup

### Prerequisites
- **Node.js** `20+`
- **npm** (or `bun`)
- *(Optional)* A **Supabase** project for persistent PostgreSQL + Auth storage (runs cleanly out of the box using `.data/stylenest-store.json` if Supabase keys are omitted)

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` and fill in your Supabase credentials (and optional admin passcode):
```env
SUPABASE_URL="https://your-project-ref.supabase.co"
SUPABASE_ANON_KEY="your-supabase-anon-key"
SUPABASE_SERVICE_ROLE_KEY="your-supabase-service-role-key"
ADMIN_PASSCODE="optional-admin-passcode"
```

### 3. Initialize Supabase Database *(if using Supabase)*
1. Open your Supabase Dashboard → **SQL Editor**.
2. Paste and run the contents of [`supabase/schema.sql`](supabase/schema.sql).
3. On first boot, the backend automatically seeds the catalog, sample orders, and subscribers if the database is empty.

### 4. Start the Development Server
```bash
npm run dev
```
The full-stack app (Express API + Vite SPA middleware) runs at **`http://localhost:3000`**.

---

## Deploying to Vercel

1. Push the repository to GitHub and import it into **Vercel**.
2. Set the following **Environment Variables** in **Vercel → Project Settings → Environment Variables**:
   - `SUPABASE_URL` — Your Supabase project URL
   - `SUPABASE_ANON_KEY` — Your Supabase anon/public key
   - `SUPABASE_SERVICE_ROLE_KEY` — Your Supabase service role key (server-side only)
   - `SESSION_SECRET` — A random 32+ character secret string (recommended so signed `sn_session` cookies verify consistently across all Vercel serverless functions)
   - `ADMIN_PASSCODE` *(optional)* — Fixed administrator passcode if you prefer not to use first-run claim
3. Deploy! Vercel builds the static frontend (`npm run build` → `dist/`), exposes `/api/*` via the functions in `api/`, and applies SPA rewrites + security headers from `vercel.json`.

---

## Available NPM Scripts

| Script | Command | Description |
| :--- | :--- | :--- |
| `npm run dev` | `tsx server.ts` | Runs the Express + Vite dev server on port `3000` |
| `npm run build` | `vite build` | Builds production client bundle into `dist/` and copies `src/assets` |
| `npm run start` | `node server.ts` | Runs the production Node server |
| `npm run lint` | `tsc --noEmit` | Runs full TypeScript type verification |
| `npm run preview` | `vite preview` | Previews the built `dist/` bundle locally |
| `npm run clean` | `rm -rf dist server.js` | Removes build output artifacts |
