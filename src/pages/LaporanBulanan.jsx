import React, { useState, useMemo } from 'react'
import { DB } from '../lib/db'
import { formatCurrency, formatDate, getMonthName, stockBadge, escHtml } from '../lib/helpers'
import TxnDetailModal from '../components/TxnDetailModal'

export default function LaporanBulanan() {
  const now = useMemo(() => new Date(), [])
  const [month, setMonth] = useState(now.getMonth())
  const [year, setYear] = useState(now.getFullYear())
  const [txnDetailId, setTxnDetailId] = useState(null)

  const prefix = `${year}-${String(month + 1).padStart(2, '0')}`
  const txns = useMemo(
    () => DB.getTransactions().filter((t) => t.transactionDate.startsWith(prefix)),
    [prefix]
  )

  const totalRevenue = useMemo(() => txns.reduce((s, t) => s + t.totalAmount, 0), [txns])
  const avgMonthly = useMemo(() => (txns.length > 0 ? Math.round(totalRevenue / txns.length) : 0), [txns, totalRevenue])
  const products = useMemo(() => DB.getProducts(), [])
  const allDetails = useMemo(() => DB.getTransactionDetails(), [])

  const years = useMemo(() => {
    const set = new Set(
      DB.getTransactions().map((t) => new Date(t.transactionDate).getFullYear())
    )
    set.add(now.getFullYear())
    return Array.from(set).sort((a, b) => b - a)
  }, [now])

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 mb-1">Laporan Bulanan</h1>
          <p className="text-sm text-slate-500">Ringkasan penjualan bulanan</p>
        </div>
        <div className="flex gap-3">
          <select
            className="form-select w-40"
            value={month}
            onChange={(e) => setMonth(Number(e.target.value))}
          >
            {Array.from({ length: 12 }, (_, i) => (
              <option key={i} value={i}>
                {getMonthName(i)}
              </option>
            ))}
          </select>
          <select
            className="form-select w-28"
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
          >
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="kpi-card">
          <div className="kpi-label">Total Pendapatan</div>
          <div className="kpi-value">{formatCurrency(totalRevenue)}</div>
          <div className="kpi-sub">{getMonthName(month)} {year}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Total Transaksi</div>
          <div className="kpi-value">{txns.length}</div>
          <div className="kpi-sub">transaksi di bulan ini</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Rata-rata per Transaksi</div>
          <div className="kpi-value">{formatCurrency(avgMonthly)}</div>
          <div className="kpi-sub">{txns.length > 0 ? 'rata-rata bulan ini' : '—'}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Total Produk Terdaftar</div>
          <div className="kpi-value">{products.length}</div>
          <div className="kpi-sub">{products.filter((p) => p.stockQuantity === 0).length} produk habis</div>
        </div>
      </div>

      {/* Empty state */}
      {txns.length === 0 && (
        <div className="text-center py-16 text-slate-400 bg-white rounded-xl border border-slate-200 mb-6">
          <svg viewBox="0 0 24 24" className="w-12 h-12 mx-auto mb-3 text-slate-300" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2" /><line x1="3" y1="9" x2="21" y2="9" /><line x1="9" y1="21" x2="9" y2="9" />
          </svg>
          <p className="font-medium">Belum ada data transaksi</p>
          <p className="text-sm">Tidak ada transaksi untuk periode ini</p>
        </div>
      )}

      {/* Transaction list */}
      {txns.length > 0 && (
        <>
          <h3 className="text-lg font-semibold text-slate-900 mb-3">Daftar Transaksi {getMonthName(month)} {year}</h3>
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
                      <td>{formatDate(t.transactionDate)}</td>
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

      {/* Stock status */}
      <h3 className="text-lg font-semibold text-slate-900 mb-3">Status Stok Akhir {getMonthName(month)} {year}</h3>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Nama Barang</th>
              <th>Harga Jual</th>
              <th>Stok Akhir</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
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
