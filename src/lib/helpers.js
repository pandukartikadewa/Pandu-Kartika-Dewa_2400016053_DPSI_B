export function formatCurrency(n) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(n)
}

export function formatDate(d) {
  return new Date(d).toLocaleDateString('id-ID', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function formatDateShort(d) {
  return new Date(d).toLocaleDateString('id-ID', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

export function todayStr() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function getMonthName(m) {
  const months = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
  ]
  return months[m]
}

export function escHtml(str) {
  if (str == null) return ''
  const el = document.createElement('div')
  el.textContent = String(str)
  return el.innerHTML
}

export function stockBadge(qty) {
  if (qty === 0) return '<span class="badge-danger">Habis</span>'
  if (qty <= 5) return '<span class="badge-warning">Menipis</span>'
  return '<span class="badge-success">Tersedia</span>'
}
