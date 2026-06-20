# Implementation Notes

## Source of Truth Documents

- **SRS.md** — Feature scope, business rules, data entities, validation rules
- **information_architecture.md** — Page inventory, route structure, navigation layout
- **design_system.md** — Color tokens, typography, component specs, responsive breakpoints
- **user_flows/** — 6 user flow documents (UC-001 through UC-006)

## Document Conflicts & Resolutions

### 1. Design System vs. Implementation
- **Conflict**: The design system specifies exact hex values (e.g., `#059669` for primary) but doesn't provide Tailwind-compatible color ramp naming.
- **Resolution**: Mapped all DS color tokens to Tailwind `colors.extend` in `tailwind.config.js`. Used DS hex values directly as the DEFAULT shade and generated 50–900 ramps for hover/focus/bg variants.

### 2. User Flow UC-005 vs. Information Architecture
- **Conflict**: UC-005 step 6 shows a date filter for daily reports, but the IA (§3.3) only lists "Laporan Harian" as a single page with no date picker.
- **Resolution**: Kept the daily report scoped to today's date only (as IA implies a single "today's report" page). No date picker was added. Monthly report is where date filtering occurs.

### 3. SRS Scope vs. Typical POS Expectations
- **Conflict**: Users would typically expect discount, membership, or payment gateway features, but SRS explicitly marks these as Out of Scope.
- **Resolution**: Strictly adhered to SRS scope. No discount, member, or payment features were implemented. Cart shows only subtotals from line items.

## Architecture Decisions

### React + Vite (Not Vanilla JS)
The original Phase 1–2 prototype was built with vanilla JavaScript in a single HTML file. For Phase 3, the stack was upgraded to React 18 + Vite 5 for:
- Component-based architecture
- Declarative state management (useState hooks)
- Fast HMR during development
- Production-optimized builds

### HashRouter (Not BrowserRouter)
Used `HashRouter` instead of `BrowserRouter` so the app works without server-side URL rewriting. The hash-based routing (`#/transaksi`) is compatible with both the Vite dev server and static production builds.

### Single Auth Context (No Auth Library)
Authentication is handled via a simple React Context + localStorage. The `Auth` module reads/writes `kasir_pos_current_user`. Routes are protected by `<ProtectedRoute>` and `<PublicRoute>` wrapper components in `App.jsx`.

### Data Layer
Data persistence uses localStorage with a `DB` module that reads/writes JSON arrays. Key namespaces:
- `kasir_pos_users` — Seed user
- `kasir_pos_products` — Product catalog
- `kasir_pos_transactions` — Completed transactions
- `kasir_pos_transaction_details` — Line items for each transaction

The `DB.seed()` function is called once at startup (in `main.jsx`) and only seeds if storage keys don't exist.

### Receipt Printing
Uses `@media print` CSS to hide everything except `#receipt-print`, then calls `window.print()`. This avoids popup blockers and works on all browsers. The receipt div is injected into the DOM only during print, then removed.

## Known Limitations
- **No search filter on daily report** — UC-004 implies search should be available on transaction page only (not report pages)
- **No data export/CSV** — Out of SRS scope
- **No pagination** — Suitable for demo data volume; real-world deployment would need it
- **No persistent sessions** — Relies on localStorage; clearing browser data removes login state

## Verification Checklist

- [x] UC-001: Login with valid/invalid credentials, field validation messages
- [x] UC-002: Product selection, cart management, payment, receipt print
- [x] UC-003: Stock list, edit product, add product
- [x] UC-004: Search by name in transaction + stock pages
- [x] UC-005: Daily KPIs, transaction list, clickable detail modal, low-stock alert
- [x] UC-006: Monthly KPIs, transaction list, clickable detail modal, stock recap
- [x] Responsive layout (mobile hamburger menu, sidebar collapse, grid adjustments)
- [x] Keyboard shortcuts (F2, F9, Ctrl+B, Enter, Escape)
- [x] Receipt print layout (80mm thermal printer format)
- [x] localStorage persistence across page reloads
