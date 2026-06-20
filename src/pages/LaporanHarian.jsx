import React, { useState, useMemo } from 'react'
import { DB } from '../lib/db'
import { formatCurrency, formatDateShort, stockBadge, escHtml } from '../lib/helpers'
import TxnDetailModal from '../components/TxnDetailModal'

export default function LaporanHarian() {
  const [txnDetailId, setTxnDetailId] = useState(null)

  const today = useMemo(() => new Date(), [])
  const todayStr = useMemo(() => today.toISOString().slice(0, 10), [today])

  const txns = useMemo(
    () => DB.getTransactions().filter((t) => t.transactionDate.slice(0, 10) === todayStr),
    [todayStr]
  )

  const totalRevenue = useMemo(() => txns.reduce((s, t) => s + t.totalAmount, 0), [txns])
  const avgTransaction = useMemo(() => (txns.length > 0 ? Math.round(totalRevenue / txns.length) : 0), [txns, totalRevenue])

  const products = useMemo(() => DB.getProducts(), [])
  const sortedProducts = useMemo(() => [...products].sort((a, b) => a.stockQuantity - b.stockQuantity), [products])
  const lowStockProducts = useMemo(() => products.filter((p) => p.stockQuantity <= 5), [products])

  const allDetails = useMemo(() => DB.getTransactionDetails(), [])

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 mb-1">Laporan Harian</h1>
      <p className="text-sm text-slate-500 mb-4">Periode: <span className="font-medium text-slate-700">{formatDateShort(today)}</span></p>

      {/* KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="kpi-card">
          <div className="kpi-label">Total Omzet Hari Ini</div>
          <div className="kpi-value">{formatCurrency(totalRevenue)}</div>
          <div className="kpi-sub">{txns.length} transaksi</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Jumlah Transaksi</div>
          <div className="kpi-value">{txns.length}</div>
          <div className="kpi-sub">transaksi hari ini</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Rata-rata per Transaksi</div>
          <div className="kpi-value">{formatCurrency(avgTransaction)}</div>
          <div className="kpi-sub">{txns.length > 0 ? 'rata-rata omzet' : '—'}</div>
        </div>
        <div className={`kpi-card ${lowStockProducts.length > 0 ? 'border-amber-400' : ''}`}>
          <div className="kpi-label">Produk Stok Menipis / Habis</div>
          <div className={`kpi-value ${lowStockProducts.length > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
            {lowStockProducts.length}
          </div>
          <div className="kpi-sub">dari {products.length} total produk</div>
        </div>
      </div>

      {/* Low stock warning */}
      {lowStockProducts.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6 flex gap-3">
          <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0 mt-0.5 text-red-500" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
            <line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />
          </svg>
          <div>
            <p className="font-semibold text-sm text-red-800">Perhatian! Stok barang berikut perlu segera direstok:</p>
            <ul className="text-sm text-red-700 mt-1 list-disc list-inside">
              {lowStockProducts.map((p) => (
                <li key={p.id}><strong>{escHtml(p.name)}</strong> — Sisa stok: {p.stockQuantity}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Transaction list */}
      {txns.length > 0 && (
        <>
          <h3 className="text-lg font-semibold text-slate-900 mb-3">Daftar Transaksi Hari Ini</h3>
          <div className="table-wrap mb-6">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Waktu</th>
                  <th>Item</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {txns.map((t) => {
                  const itemDetails = allDetails.filter((d) => d.transactionId === t.id)
                  const totalItems = itemDetails.reduce((s, d) => s + d.quantity, 0)
                  return (
                    <tr
                      key={t.id}
                      className="cursor-pointer"
                      onClick={() => setTxnDetailId(t.id)}
                    >
                      <td className="font-mono text-xs text-slate-500">#{t.id}</td>
                      <td>
                        {new Date(t.transactionDate).toLocaleString('id-ID', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                      <td>{totalItems}</td>
                      <td className="font-semibold">{formatCurrency(t.totalAmount)}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Stock table */}
      <h3 className="text-lg font-semibold text-slate-900 mb-3">Sisa Stok Semua Produk</h3>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Nama Barang</th>
              <th>Harga Jual</th>
              <th>Sisa Stok</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {sortedProducts.map((p) => (
              <tr key={p.id} className={p.stockQuantity <= 5 ? 'bg-red-50/50' : ''}>
                <td className="text-slate-400 text-xs font-mono">#{p.id}</td>
                <td className="font-medium">{escHtml(p.name)}</td>
                <td>{formatCurrency(p.price)}</td>
                <td
                  className={`font-semibold ${
                    p.stockQuantity === 0
                      ? 'text-red-600'
                      : p.stockQuantity <= 5
                        ? 'text-amber-600'
                        : ''
                  }`}
                >
                  {p.stockQuantity}
                </td>
                <td dangerouslySetInnerHTML={{ __html: stockBadge(p.stockQuantity) }} />
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <TxnDetailModal open={!!txnDetailId} onClose={() => setTxnDetailId(null)} txnId={txnDetailId} />
    </div>
  )
}
