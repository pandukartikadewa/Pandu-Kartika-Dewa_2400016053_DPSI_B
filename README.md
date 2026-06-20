# Aplikasi Kasir Toko — Frontend Prototype

Web-based Point of Sale (POS) application prototype built with **React, Vite, Tailwind CSS, React Router**, and **localStorage** for data persistence.

## Features

- **Login** — Authentication with role-based access (UC-001)
- **Transaksi Penjualan** — Product search, cart management, payment with receipt printing (UC-002)
- **Kelola Stok** — View, edit, and add products (UC-003)
- **Cari Produk** — Real-time search in transaction and stock pages (UC-004)
- **Laporan Harian** — Daily revenue KPIs, transaction list with detail modal, low-stock alerts, stock overview (UC-005)
- **Laporan Bulanan** — Monthly revenue KPIs, transaction recap with detail modal, end-of-month stock status (UC-006)

## Install & Run

```bash
npm install
npm run dev
```

Open the URL shown in terminal (typically `http://localhost:5173`).

## Login

| Username | Password   | Role  |
| -------- | ---------- | ----- |
| `kasir`  | `kasir123` | kasir |

## Test the Demo

1. Login with `kasir` / `kasir123`
2. **Transaksi**: Click a product to add to cart, adjust quantities, click "Bayar & Cetak Struk (F9)" or press `F9` / `Ctrl+B`, enter payment amount, confirm
3. **Kelola Stok**: View product list, click "Edit" to modify a product, or "Tambah Produk" to add new
4. Search products using the search bar or press `F2` in the transaction page
5. **Laporan Harian**: View today's KPIs, click any transaction row for details
6. **Laporan Bulanan**: Select month/year, view KPIs and transaction list

### Keyboard Shortcuts (Transaction Page)

| Key          | Action         |
| ------------ | -------------- |
| `F2`         | Focus search   |
| `F9`         | Open payment   |
| `Ctrl+B`     | Open payment   |
| `Enter` (pay)| Confirm payment |
| `Escape`     | Close modal    |

## Reset localStorage

Open **Browser DevTools → Application → Local Storage** and delete all entries starting with `kasir_pos_`, or run:

```js
Object.keys(localStorage)
  .filter(k => k.startsWith('kasir_pos_'))
  .forEach(k => localStorage.removeItem(k))
```

Then reload the page. Seed data (user + 6 products) will be re-created automatically.

## Tech Stack

- **React 18** — UI library
- **Vite 5** — Build tool & dev server
- **Tailwind CSS 3** — Utility-first CSS
- **React Router v6** — Client-side routing (HashRouter)
- **localStorage** — Data persistence (no backend)

## Build for Production

```bash
npm run build
npm run preview
```

Produces a static `dist/` folder that can be served from any static file server.
