export const STORE_PREFIX = 'kasir_pos_'
export const APP_NAME = 'Aplikasi Kasir Toko'

export const STORES = {
  USERS: STORE_PREFIX + 'users',
  PRODUCTS: STORE_PREFIX + 'products',
  TRANSACTIONS: STORE_PREFIX + 'transactions',
  TRANSACTION_DETAILS: STORE_PREFIX + 'transaction_details',
}

export const SEED_USER = {
  username: 'kasir',
  password: 'kasir123',
  name: 'Kasir Utama',
  role: 'kasir',
}

export const SEED_PRODUCTS = [
  { id: 1, name: 'Kopi Arabika 200gr', price: 45000, stockQuantity: 20 },
  { id: 2, name: 'Teh Hijau Celup 50pcs', price: 15000, stockQuantity: 35 },
  { id: 3, name: 'Gula Pasir 1kg', price: 18000, stockQuantity: 50 },
  { id: 4, name: 'Minyak Goreng 1L', price: 22000, stockQuantity: 15 },
  { id: 5, name: 'Beras Premium 5kg', price: 75000, stockQuantity: 10 },
  { id: 6, name: 'Kecap Manis 600ml', price: 12000, stockQuantity: 0 },
]
