import React from 'react'
import Modal from './Modal'
import { formatCurrency, formatDate } from '../lib/helpers'
import { DB } from '../lib/db'

export default function TxnDetailModal({ open, onClose, txnId }) {
  if (!txnId) return null

  const txn = DB.getTransaction(txnId)
  if (!txn) return null

  const details = DB.getTransactionDetails(txnId)
  const products = DB.getProducts()

  return (
    <Modal open={open} onClose={onClose} title={`Detail Transaksi #${txn.id}`} maxWidth="520px"
      footer={<button className="btn-secondary" onClick={onClose}>Tutup</button>}
    >
      <div className="text-sm text-slate-500 mb-3">{formatDate(txn.transactionDate)}</div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Produk</th><th>Harga</th><th>Qty</th><th>Subtotal</th></tr>
          </thead>
          <tbody>
            {details.map((d) => {
              const p = products.find((x) => x.id === d.productId)
              return (
                <tr key={d.id || d.productId}>
                  <td className="font-medium">{p ? p.name : `Produk #${d.productId}`}</td>
                  <td>{formatCurrency(d.unitPrice)}</td>
                  <td>{d.quantity}</td>
                  <td className="font-semibold">{formatCurrency(d.subtotal)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <div className="flex justify-between items-center py-3 mt-2 border-t-2 border-slate-200">
        <span className="font-semibold text-base">Total</span>
        <span className="font-semibold text-base text-emerald-600">{formatCurrency(txn.totalAmount)}</span>
      </div>
      <div className="flex justify-between py-1 text-sm">
        <span className="text-slate-500">Bayar</span>
        <span>{formatCurrency(txn.amountPaid)}</span>
      </div>
      <div className="flex justify-between py-1 text-sm">
        <span className="text-slate-500">Kembali</span>
        <span>{formatCurrency(txn.changeAmount)}</span>
      </div>
    </Modal>
  )
}
