# SNR — Product Catalog & Shopping Cart

An editorial, frontend-only product catalog and shopping bag built with **Next.js App Router**, **React**, **strict TypeScript**, and **Tailwind CSS**, powered by live data from the [DummyJSON Products API](https://dummyjson.com/products). Designed to feel like a calm, tactile concept storefront in both light and dark modes while demonstrating clean client-side architecture, state integrity, hydration safety, and accessibility.

---

## Features

- **Live Catalog Fetching (`?limit=0`)**: Loads the full DummyJSON catalog in a single abortable request with defensive DTO normalization, loading skeletons, retryable error recovery, and empty-catalog handling.
- **Debounced Search, Category Chips & Sorting**:
  - 300 ms debounced case-insensitive title search (`/` keyboard shortcut to focus, `Escape` to clear).
  - Dynamic category filter chips derived exclusively from fetched products, displaying live per-category counts for the current search.
  - Sorting by Featured (original order), Price low-to-high, Price high-to-low, and Title A–Z.
  - Shareable, reload-safe URL query state (`?q=&category=&sort=`) synchronized via `router.replace`.
  - Progressive reveal showing 24 items per batch (`Show more`).
- **Quick View Modal**: Native `<dialog>` product detail view with keyboard-operable image gallery (`ArrowLeft` / `ArrowRight` and thumbnails), stock/availability status, and quantity-aware add-to-cart.
- **Shopping Bag Drawer**:
  - Slide-over drawer on desktop and bottom-sheet drawer on mobile.
  - Stock-capped quantity steppers (`−` / `+`, decrementing from `1` removes the line), line totals, remove control, inline confirmation for clearing the bag, and integer-cent USD subtotal math.
  - Skeleton loading rows and error recovery messaging when persisted items exist while the catalog is loading or unavailable.
- **Hydration-Safe Persistence**: Versioned `localStorage` persistence (`snr-cart`, version `1`) restored post-mount with schema validation, duplicate merging, stock clamping, unknown-ID pruning, `try/catch` safety, and cross-tab sync via the `storage` event.
- **Light & Dark Themes**: Warm ivory light theme and warm near-black + sage dark theme respecting `prefers-color-scheme` on first visit, persisted in `localStorage` (`snr-theme`), initialized via a blocking `<head>` script to prevent flash, and toggled with a View Transitions circular reveal where supported.

---

## Tech Stack

- **Framework**: Next.js `16.5.3` (App Router, Turbopack), React `19.3.1`
- **Language**: TypeScript (`strict: true`)
- **Styling**: Tailwind CSS `4.3.3` with CSS custom property tokens (`@theme inline`)
- **Typography**: `Instrument Serif` + `Geist` via `next/font/google`
- **Icons & Motion**: `lucide-react`, `motion` (`motion/react` with `<MotionConfig reducedMotion="user">`)
- **Unit Testing**: Vitest

---

## Prerequisites

- **Node.js** 20+ (verified on Node `v22.19.0`)
- **npm** (verified on npm `10.9.3`)

---

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Available Scripts

All commands below match [package.json](package.json):

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Create an optimized production build |
| `npm start` | Serve the production build locally |
| `npm run lint` | Run ESLint across the repository |
| `npm run typecheck` | Run TypeScript type checking (`tsc --noEmit`) |
| `npm test` | Run Vitest unit tests (`vitest run`) |

---

## Data Source

- **Endpoint**: `https://dummyjson.com/products?limit=0`
- **Image CDN**: `cdn.dummyjson.com` (configured via `images.remotePatterns` in [next.config.ts](next.config.ts))
- **Field handling**:
  - Decimal prices (e.g. `9.99`) are converted into integer cents (`999`) during normalization for all cart math.
  - `discountPercentage` is displayed as a metadata badge only and does not alter prices or totals.
  - Optional fields such as `brand` are handled defensively.
  - Noise fields from the API (`minimumOrderQuantity`, `warrantyInformation`, `dimensions`, `meta`, `reviews`) are intentionally ignored.

---

## Architecture & Engineering Decisions

```text
src/
├── app/
│   ├── globals.css          # Light/dark semantic tokens, fluid scale, reduced-motion
│   ├── layout.tsx           # Fonts, metadata, blocking theme script, providers
│   └── page.tsx             # Suspense boundary around StorefrontShell
├── components/
│   ├── cart/                # CartProvider, CartDrawer, CartLine, QuantityStepper, CartButton
│   ├── catalog/             # StorefrontShell, Toolbar, SearchField, CategoryChips, SortSelect,
│   │                        # ProductGrid, ProductCard, QuickView, States
│   ├── layout/              # AnnouncementBar, Header, Hero, Footer, ThemeProvider, ThemeToggle
│   └── ui/                  # Button, IconButton, Badge, Chip, Skeleton, SafeImage, Dialog
├── hooks/                   # useProducts, useDebouncedValue, useCatalogParams, useCart
├── lib/
│   ├── api/                 # products.ts (fetch + DTO validation + normalization) + tests
│   ├── catalog/             # selectors.ts (pure search/filter/sort) + tests
│   ├── cart/                # reducer.ts, selectors.ts, storage.ts + tests
│   ├── format/              # money.ts, category.ts
│   └── utils/               # cn.ts, scroll.ts
└── types/                   # product.ts
```

Key decisions:
1. **Fetch once, filter locally**: Fetching `limit=0` once avoids per-keystroke API requests and supports instant derived filtering and sorting.
2. **Derived catalog state**: Search, category filter, category counts, and sort order are computed from the source `products` array via `useMemo`—never duplicated into component state.
3. **Single-source-of-truth cart**: `CartProvider` stores only `{ productId, quantity }[]` via `cartReducer`; line models, unit counts, and subtotals are derived by joining with the loaded catalog.
4. **Integer-cent money arithmetic**: Eliminates floating-point drift (e.g. `9.99 * 3`) before formatting with `Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })`.
5. **Hydration-safe storage & theming**:
   - Cart restoration runs post-mount via `useEffect`, gated so writes never run before restore completes, while `CartButton` renders a neutral placeholder (`–`) until hydrated.
   - Theme class is applied before first paint by a tiny inline script in `<head>` and synced across tabs via `useSyncExternalStore`.

---

## Cart Persistence Behavior

- Stored in `localStorage` under key `snr-cart` as `{ "version": 1, "items": [{ "productId": number, "quantity": number }] }`.
- Invalid JSON, wrong schema versions, non-integer/non-positive quantities, and invalid product IDs are discarded; duplicate IDs are merged.
- Once the catalog finishes loading, unknown or out-of-stock IDs are pruned and quantities are clamped to `product.stock`.
- Updates propagate across open tabs via the browser `storage` event.
- If `localStorage` is unavailable (e.g. strict private browsing or quota errors), the cart continues functioning in memory without throwing.

---

## Accessibility

- Semantic landmarks (`<header>`, `<nav>`, `<main id="main-content">`, `<footer>`) and a keyboard `"Skip to main content"` link.
- Native `<dialog>` (`showModal()`) for both Quick View and Cart Drawer, handling Escape close, backdrop dismissal, body scroll lock, and focus restoration to the triggering control.
- `aria-live="polite"` announcements for filtered result counts, quantity steppers, and cart totals.
- Keyboard shortcuts: `/` focuses catalog search; `Escape` clears the focused search input or closes active dialogs; `ArrowLeft`/`ArrowRight` navigates Quick View gallery images.
- Global `<MotionConfig reducedMotion="user">` and CSS `@media (prefers-reduced-motion: reduce)` overrides, plus scroll-behavior checks for imperative scrolling.

---

## Known Limitations

- **Frontend-only demo**: Checkout, payments, user accounts, and order placement are intentionally omitted because this is a frontend-only storefront.
- **External API dependency**: Catalog availability, imagery, and stock numbers depend on the public `dummyjson.com` service.
