import React, { useState } from 'react'
import { DB } from '../lib/db'
import { formatCurrency, escHtml, stockBadge } from '../lib/helpers'
import { SEED_PRODUCTS } from '../lib/constants'
import Modal from '../components/Modal'

export default function Stok() {
  const [products, setProducts] = useState(() => DB.getProducts())
  const [search, setSearch] = useState('')
  const [editProduct, setEditProduct] = useState(null)
  const [editForm, setEditForm] = useState({ name: '', price: '', stockQuantity: '' })
  const [addOpen, setAddOpen] = useState(false)
  const [addForm, setAddForm] = useState({ name: '', price: '', stockQuantity: '' })
  const [addErrors, setAddErrors] = useState({})

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      String(p.id) === search
  )

  const openEdit = (p) => {
    setEditProduct(p)
    setEditForm({ name: p.name, price: String(p.price), stockQuantity: String(p.stockQuantity) })
  }

  const saveEdit = () => {
    if (!editForm.name.trim() || !editForm.price || !editForm.stockQuantity) return
    const updated = {
      ...editProduct,
      name: editForm.name.trim(),
      price: Number(editForm.price),
      stockQuantity: Number(editForm.stockQuantity),
    }
    DB.saveProduct(updated)
    setEditProduct(null)
    setProducts(DB.getProducts())
  }

  const validateAdd = () => {
    const errs = {}
    if (!addForm.name.trim()) errs.name = 'Nama produk harus diisi'
    if (!addForm.price || Number(addForm.price) <= 0) errs.price = 'Harga harus lebih dari 0'
    if (addForm.stockQuantity === '' || Number(addForm.stockQuantity) < 0) errs.stockQuantity = 'Stok tidak boleh negatif'
    setAddErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleAdd = () => {
    if (!validateAdd()) return
    const product = {
      name: addForm.name.trim(),
      price: Number(addForm.price),
      stockQuantity: Number(addForm.stockQuantity),
    }
    DB.saveProduct(product)
    setAddOpen(false)
    setAddForm({ name: '', price: '', stockQuantity: '' })
    setAddErrors({})
    setProducts(DB.getProducts())
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 mb-1">Kelola Stok</h1>
          <p className="text-sm text-slate-500">{products.length} total produk</p>
        </div>
        <button className="btn-primary" onClick={() => setAddOpen(true)}>
          <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Tambah Produk
        </button>
      </div>

      {/* Search */}
      <div className="relative mb-4 max-w-md">
        <svg viewBox="0 0 24 24" className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input
          type="text"
          className="form-input pl-9"
          placeholder="Cari produk..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Table */}
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Nama Barang</th>
              <th>Harga Jual</th>
              <th>Sisa Stok</th>
              <th>Status</th>
              <th className="text-right">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan="6" className="text-center py-12 text-slate-400">
                  Produk tidak ditemukan
                </td>
              </tr>
            ) : (
              filtered.map((p) => (
                <tr key={p.id} className={p.stockQuantity <= 5 ? 'bg-red-50/50' : ''}>
                  <td className="text-slate-400 text-xs font-mono">#{p.id}</td>
                  <td className="font-medium">{escHtml(p.name)}</td>
                  <td>{formatCurrency(p.price)}</td>
                  <td className={`font-semibold ${p.stockQuantity === 0 ? 'text-red-600' : p.stockQuantity <= 5 ? 'text-amber-600' : ''}`}>
                    {p.stockQuantity}
                  </td>
                  <td dangerouslySetInnerHTML={{ __html: stockBadge(p.stockQuantity) }} />
                  <td className="text-right">
                    <button className="btn-secondary btn-sm" onClick={() => openEdit(p)}>
                      <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                      </svg>
                      Edit
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Edit modal */}
      <Modal
        open={!!editProduct}
        onClose={() => setEditProduct(null)}
        title="Edit Produk"
        footer={
          <>
            <button className="btn-secondary" onClick={() => setEditProduct(null)}>Batal</button>
            <button className="btn-primary" onClick={saveEdit}>Simpan</button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="form-label">Nama Produk</label>
            <input
              type="text"
              className="form-input"
              value={editForm.name}
              onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))}
            />
          </div>
          <div>
            <label className="form-label">Harga Jual (Rp)</label>
            <input
              type="number"
              className="form-input"
              value={editForm.price}
              onChange={(e) => setEditForm((f) => ({ ...f, price: e.target.value }))}
              min="0"
            />
          </div>
          <div>
            <label className="form-label">Stok</label>
            <input
              type="number"
              className="form-input"
              value={editForm.stockQuantity}
              onChange={(e) => setEditForm((f) => ({ ...f, stockQuantity: e.target.value }))}
              min="0"
            />
          </div>
        </div>
      </Modal>

      {/* Add modal */}
      <Modal
        open={addOpen}
        onClose={() => { setAddOpen(false); setAddErrors({}) }}
        title="Tambah Produk Baru"
        footer={
          <>
            <button className="btn-secondary" onClick={() => { setAddOpen(false); setAddErrors({}) }}>Batal</button>
            <button className="btn-primary" onClick={handleAdd}>Tambah</button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="form-label">Nama Produk</label>
            <input
              type="text"
              className={`form-input ${addErrors.name ? 'border-red-400' : ''}`}
              placeholder="Nama produk"
              value={addForm.name}
              onChange={(e) => setAddForm((f) => ({ ...f, name: e.target.value }))}
            />
            {addErrors.name && <p className="text-red-600 text-xs mt-1">{addErrors.name}</p>}
          </div>
          <div>
            <label className="form-label">Harga Jual (Rp)</label>
            <input
              type="number"
              className={`form-input ${addErrors.price ? 'border-red-400' : ''}`}
              placeholder="0"
              value={addForm.price}
              onChange={(e) => setAddForm((f) => ({ ...f, price: e.target.value }))}
              min="0"
            />
            {addErrors.price && <p className="text-red-600 text-xs mt-1">{addErrors.price}</p>}
          </div>
          <div>
            <label className="form-label">Stok Awal</label>
            <input
              type="number"
              className={`form-input ${addErrors.stockQuantity ? 'border-red-400' : ''}`}
              placeholder="0"
              value={addForm.stockQuantity}
              onChange={(e) => setAddForm((f) => ({ ...f, stockQuantity: e.target.value }))}
              min="0"
            />
            {addErrors.stockQuantity && <p className="text-red-600 text-xs mt-1">{addErrors.stockQuantity}</p>}
          </div>
        </div>
      </Modal>
    </div>
  )
}
