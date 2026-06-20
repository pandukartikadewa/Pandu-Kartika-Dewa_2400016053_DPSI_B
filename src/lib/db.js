import { STORES, SEED_USER, SEED_PRODUCTS } from './constants'

function read(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || []
  } catch {
    return []
  }
}

function write(key, data) {
  localStorage.setItem(key, JSON.stringify(data))
}

export const DB = {
  // --------------- Users ---------------
  getUsers() {
    return read(STORES.USERS)
  },

  seed() {
    if (!localStorage.getItem(STORES.USERS)) {
      write(STORES.USERS, [SEED_USER])
    }
    if (!localStorage.getItem(STORES.PRODUCTS)) {
      write(STORES.PRODUCTS, SEED_PRODUCTS)
    }
    if (!localStorage.getItem(STORES.TRANSACTIONS)) {
      write(STORES.TRANSACTIONS, [])
    }
    if (!localStorage.getItem(STORES.TRANSACTION_DETAILS)) {
      write(STORES.TRANSACTION_DETAILS, [])
    }
  },

  // --------------- Products ---------------
  getProducts() {
    return read(STORES.PRODUCTS)
  },

  getProduct(id) {
    return read(STORES.PRODUCTS).find((p) => p.id === id) || null
  },

  saveProduct(product) {
    const products = read(STORES.PRODUCTS)
    const idx = products.findIndex((p) => p.id === product.id)
    if (idx >= 0) {
      products[idx] = product
    } else {
      const maxId = products.length > 0 ? Math.max(...products.map((p) => p.id)) : 0
      product.id = maxId + 1
      products.push(product)
    }
    write(STORES.PRODUCTS, products)
    return product
  },

  updateStock(productId, delta) {
    const products = read(STORES.PRODUCTS)
    const product = products.find((p) => p.id === productId)
    if (!product) return null
    product.stockQuantity += delta
    if (product.stockQuantity < 0) product.stockQuantity = 0
    write(STORES.PRODUCTS, products)
    return product
  },

  // --------------- Transactions ---------------
  getTransactions() {
    return read(STORES.TRANSACTIONS)
  },

  getTransaction(id) {
    return read(STORES.TRANSACTIONS).find((t) => t.id === id) || null
  },

  saveTransaction(transaction) {
    const transactions = read(STORES.TRANSACTIONS)
    const maxId = transactions.length > 0 ? Math.max(...transactions.map((t) => t.id)) : 0
    transaction.id = maxId + 1
    transactions.push(transaction)
    write(STORES.TRANSACTIONS, transactions)
    return transaction
  },

  // --------------- Transaction Details ---------------
  getTransactionDetails(txnId) {
    const all = read(STORES.TRANSACTION_DETAILS)
    return txnId != null ? all.filter((d) => d.transactionId === txnId) : all
  },

  saveTransactionDetails(details) {
    const all = read(STORES.TRANSACTION_DETAILS)
    all.push(...details)
    write(STORES.TRANSACTION_DETAILS, all)
  },
}
