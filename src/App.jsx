import React, { createContext, useContext, useState, useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { Auth } from './lib/auth'
import Layout from './components/Layout'
import Login from './pages/Login'
import Transaksi from './pages/Transaksi'
import Stok from './pages/Stok'
import LaporanHarian from './pages/LaporanHarian'
import LaporanBulanan from './pages/LaporanBulanan'

const AuthContext = createContext()

export function useAuth() {
  return useContext(AuthContext)
}

function ProtectedRoute({ children }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  return children
}

function PublicRoute({ children }) {
  const { user } = useAuth()
  if (user) return <Navigate to="/transaksi" replace />
  return children
}

export default function App() {
  const [user, setUser] = useState(() => Auth.getCurrent())

  const login = (username, password) => {
    const result = Auth.login(username, password)
    if (result.ok) {
      setUser(result.user)
    }
    return result
  }

  const logout = () => {
    Auth.logout()
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      <Routes>
        <Route
          path="/login"
          element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          }
        />
        <Route
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route path="/transaksi" element={<Transaksi />} />
          <Route path="/stok" element={<Stok />} />
          <Route path="/laporan/harian" element={<LaporanHarian />} />
          <Route path="/laporan/bulanan" element={<LaporanBulanan />} />
        </Route>
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </AuthContext.Provider>
  )
}
