import React, { useState, useEffect, useRef, useCallback } from 'react'
import { DB } from '../lib/db'
import { formatCurrency, escHtml } from '../lib/helpers'
import { useAuth } from '../App'
import Modal from '../components/Modal'

export default function Transaksi() {
  const { user } = useAuth()
  const [products, setProducts] = useState(() => DB.getProducts())
  const [search, setSearch] = useState('')
  const [cart, setCart] = useState([])
  const [payOpen, setPayOpen] = useState(false)
  const [payAmount, setPayAmount] = useState('')
  const [payError, setPayError] = useState('')
  const [receiptHtml, setReceiptHtml] = useState('')
  const receiptRef = useRef(null)
  const searchRef = useRef(null)

  const filtered = products.filter(
    (p) => p.name.toLowerCase().includes(search.toLowerCase()) || String(p.id) === search
  )

  const addToCart = (product) => {
    if (product.stockQuantity <= 0) return
    setCart((prev) => {
      const existing = prev.find((c) => c.productId === product.id)
      if (existing) {
        if (existing.quantity >= product.stockQuantity) return prev
        return prev.map((c) =>
          c.productId === product.id ? { ...c, quantity: c.quantity + 1 } : c
        )
      }
      return [
        ...prev,
        { productId: product.id, name: product.name, unitPrice: product.price, quantity: 1, subtotal: product.price },
      ]
    })
  }

  const updateCartQty = (productId, delta) => {
    const p = products.find((x) => x.id === productId)
    setCart((prev) =>
      prev
        .map((c) => {
          if (c.productId !== productId) return c
          const newQty = c.quantity + delta
          if (newQty <= 0) return null
          if (newQty > p.stockQuantity) return c
          return { ...c, quantity: newQty, subtotal: c.unitPrice * newQty }
        })
        .filter(Boolean)
    )
  }

  const removeFromCart = (productId) => {
    setCart((prev) => prev.filter((c) => c.productId !== productId))
  }

  const clearCart = () => setCart([])

  const totalItems = cart.reduce((s, c) => s + c.quantity, 0)
  const totalBelanja = cart.reduce((s, c) => s + c.subtotal, 0)

  const handlePayOpen = () => {
    if (cart.length === 0) return
    setPayAmount('')
    setPayError('')
    setPayOpen(true)
  }

  const handlePayConfirm = () => {
    const amount = Number(payAmount)
    if (!payAmount || isNaN(amount) || amount <= 0) {
      setPayError('Jumlah bayar harus diisi dengan angka yang valid')
      return
    }
    if (amount < totalBelanja) {
      setPayError('Jumlah bayar kurang dari total belanja')
      return
    }

    const change = amount - totalBelanja
    const now = new Date()
    const txn = DB.saveTransaction({
      transactionDate: now.toISOString(),
      totalAmount: totalBelanja,
      amountPaid: amount,
      changeAmount: change,
      cashierName: user?.name || 'Kasir',
    })

    const details = cart.map((c) => ({
      transactionId: txn.id,
      productId: c.productId,
      unitPrice: c.unitPrice,
      quantity: c.quantity,
      subtotal: c.subtotal,
    }))
    DB.saveTransactionDetails(details)

    cart.forEach((c) => DB.updateStock(c.productId, -c.quantity))

    setPayOpen(false)
    setCart([])
    setProducts(DB.getProducts())

    showReceipt(txn, cart, amount, change)
  }

  const showReceipt = (txn, cartItems, paid, change) => {
    const lines = cartItems.map(
      (c) =>
        `<tr><td>${escHtml(c.name)}</td><td style="text-align:center">${c.quantity}</td><td style="text-align:right">${formatCurrency(c.subtotal)}</td></tr>`
    ).join('')

    setReceiptHtml(`
      <div id="receipt-print" style="font-family:'Courier New',monospace;font-size:12px;width:80mm;padding:8px;margin:0 auto;background:white">
        <div style="text-align:center;font-weight:bold;font-size:14px;margin-bottom:4px">TOKO</div>
        <div style="text-align:center;font-size:11px;margin-bottom:8px">Jl. Contoh No. 123<br/>Telp: 0812-3456-7890</div>
        <hr style="border-top:1px dashed #000"/>
        <div style="display:flex;justify-content:space-between;font-size:11px;margin:4px 0">
          <span>#${txn.id}</span><span>${new Date(txn.transactionDate).toLocaleString('id-ID')}</span>
        </div>
        <hr style="border-top:1px dashed #000"/>
        <table style="width:100%;font-size:11px">
          <thead><tr><th style="text-align:left">Item</th><th style="text-align:center">Qty</th><th style="text-align:right">Subtotal</th></tr></thead>
          <tbody>${lines}</tbody>
        </table>
        <hr style="border-top:1px dashed #000"/>
        <div style="display:flex;justify-content:space-between;font-weight:bold;font-size:13px">
          <span>TOTAL</span><span>${formatCurrency(txn.totalAmount)}</span>
        </div>
        <div style="display:flex;justify-content:space-between;font-size:11px">
          <span>Bayar</span><span>${formatCurrency(paid)}</span>
        </div>
        <div style="display:flex;justify-content:space-between;font-size:11px">
          <span>Kembali</span><span>${formatCurrency(change)}</span>
        </div>
        <hr style="border-top:1px dashed #000"/>
        <div style="text-align:center;font-size:11px;margin-top:4px">Terima kasih telah berbelanja</div>
      </div>
    `)

    setTimeout(() => {
      window.print()
      setTimeout(() => setReceiptHtml(''), 100)
    }, 100)
  }

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e) => {
      if (e.key === 'F2') {
        e.preventDefault()
        searchRef.current?.focus()
      }
      if ((e.key === 'F9' || (e.ctrlKey && e.key === 'b')) && cart.length > 0) {
        e.preventDefault()
        handlePayOpen()
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [cart.length])

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 mb-1">Transaksi Penjualan</h1>
      <p className="text-sm text-slate-500 mb-6">Pilih produk dan lakukan pembayaran</p>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Product grid */}
        <div className="lg:col-span-2">
          {/* Search */}
          <div className="relative mb-4">
            <svg viewBox="0 0 24 24" className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              ref={searchRef}
              type="text"
              className="form-input pl-9"
              placeholder="Cari produk (F2)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* Product grid */}
          {filtered.length === 0 ? (
            <div className="text-center py-16 text-slate-400">
              <svg viewBox="0 0 24 24" className="w-12 h-12 mx-auto mb-3 text-slate-300" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <p className="font-medium">Produk tidak ditemukan</p>
              <p className="text-sm">Coba gunakan kata kunci lain</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {filtered.map((p) => {
                const outOfStock = p.stockQuantity <= 0
                return (
                  <button
                    key={p.id}
                    disabled={outOfStock}
                    onClick={() => addToCart(p)}
                    className={`card card-shadow text-left transition-all hover:shadow-md ${
                      outOfStock ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:border-emerald-300'
                    }`}
                  >
                    <div className="text-xs font-medium text-slate-400 mb-1">#{p.id}</div>
                    <div className="font-semibold text-sm text-slate-900 mb-2 line-clamp-2">{escHtml(p.name)}</div>
                    <div className="text-emerald-600 font-bold text-base mb-2">{formatCurrency(p.price)}</div>
                    <div className="flex items-center gap-2">
                      {outOfStock ? (
                        <span className="badge-danger">Habis</span>
                      ) : p.stockQuantity <= 5 ? (
                        <span className="badge-warning">Stok {p.stockQuantity}</span>
                      ) : (
                        <span className="badge-success">Stok {p.stockQuantity}</span>
                      )}
                      {!outOfStock && (
                        <span className="text-xs text-slate-400 ml-auto">+ Tambah</span>
                      )}
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </div>

        {/* Right: Cart */}
        <div className="card card-shadow flex flex-col h-[calc(100vh-12rem)] lg:h-auto">
          <div className="flex items-center justify-between mb-3 pb-3 border-b border-slate-200">
            <h2 className="font-semibold text-slate-900">Keranjang Belanja</h2>
            {cart.length > 0 && (
              <button className="btn-danger btn-sm" onClick={clearCart}>Kosongkan</button>
            )}
          </div>

          <div className="flex-1 overflow-y-auto space-y-2 min-h-0">
            {cart.length === 0 ? (
              <div className="text-center py-12 text-slate-400">
                <svg viewBox="0 0 24 24" className="w-12 h-12 mx-auto mb-2 text-slate-300" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" />
                  <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
                </svg>
                <p className="font-medium">Belum ada item</p>
                <p className="text-xs">Klik produk untuk menambah</p>
              </div>
            ) : (
              cart.map((c) => (
                <div key={c.productId} className="flex items-center gap-2 bg-slate-50 rounded-lg p-2.5">
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate">{escHtml(c.name)}</div>
                    <div className="text-xs text-slate-500">{formatCurrency(c.unitPrice)}</div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      className="w-7 h-7 rounded-md bg-white border border-slate-200 flex items-center justify-center hover:bg-slate-100 text-sm font-medium"
                      onClick={() => updateCartQty(c.productId, -1)}
                    >
                      -
                    </button>
                    <span className="w-8 text-center text-sm font-semibold">{c.quantity}</span>
                    <button
                      className="w-7 h-7 rounded-md bg-white border border-slate-200 flex items-center justify-center hover:bg-slate-100 text-sm font-medium"
                      onClick={() => updateCartQty(c.productId, 1)}
                    >
                      +
                    </button>
                  </div>
                  <div className="text-sm font-semibold text-emerald-600 w-20 text-right">
                    {formatCurrency(c.subtotal)}
                  </div>
                  <button
                    className="text-slate-300 hover:text-red-500 transition-colors p-1"
                    onClick={() => removeFromCart(c.productId)}
                  >
                    <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                    </svg>
                  </button>
                </div>
              ))
            )}
          </div>

          {cart.length > 0 && (
            <div className="border-t border-slate-200 pt-3 mt-3 space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Total Item</span>
                <span className="font-semibold">{totalItems}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Total Belanja</span>
                <span className="text-lg font-bold text-emerald-600">{formatCurrency(totalBelanja)}</span>
              </div>
              <button className="btn-primary w-full py-3 text-base" onClick={handlePayOpen}>
                Bayar & Cetak Struk (F9)
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Payment modal */}
      <Modal
        open={payOpen}
        onClose={() => { setPayOpen(false); setPayError('') }}
        title="Pembayaran"
        maxWidth="420px"
        footer={
          <>
            <button className="btn-secondary" onClick={() => { setPayOpen(false); setPayError('') }}>Batal</button>
            <button className="btn-primary" onClick={handlePayConfirm} disabled={!payAmount || Number(payAmount) <= 0}>
              Cetak Struk & Selesai (Enter)
            </button>
          </>
        }
      >
        <div className="text-center mb-4">
          <div className="text-sm text-slate-500">Total Belanja</div>
          <div className="text-3xl font-bold text-emerald-600">{formatCurrency(totalBelanja)}</div>
        </div>
        <div className="mb-3">
          <label className="form-label">Jumlah Bayar</label>
          <input
            type="number"
            className={`form-input text-lg font-semibold ${payError ? 'border-red-400 focus:border-red-500 focus:ring-red-200' : ''}`}
            placeholder="Masukkan jumlah uang pelanggan"
            value={payAmount}
            onChange={(e) => { setPayAmount(e.target.value); setPayError('') }}
            onKeyDown={(e) => { if (e.key === 'Enter') handlePayConfirm() }}
            autoFocus
            min="0"
          />
        </div>
        {payError && (
          <div className="text-red-600 text-sm bg-red-50 rounded-lg px-3 py-2">{payError}</div>
        )}
        {payAmount && Number(payAmount) >= totalBelanja && (
          <div className="bg-emerald-50 text-emerald-800 text-center rounded-lg py-3 mt-2">
            <div className="text-xs text-emerald-600">Kembalian</div>
            <div className="text-xl font-bold text-emerald-700">{formatCurrency(Number(payAmount) - totalBelanja)}</div>
          </div>
        )}
      </Modal>

      {/* Receipt (hidden, for print) */}
      {receiptHtml && <div ref={receiptRef} dangerouslySetInnerHTML={{ __html: receiptHtml }} />}
    </div>
  )
}
