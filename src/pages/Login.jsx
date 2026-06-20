import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../App'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')

  const validate = () => {
    const errs = {}
    if (!username.trim()) errs.username = 'Username harus diisi'
    if (!password) errs.password = 'Password harus diisi'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setServerError('')
    if (!validate()) return
    const result = login(username.trim(), password)
    if (result.ok) {
      navigate('/transaksi', { replace: true })
    } else {
      setServerError(result.error || 'Login gagal')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-50 to-slate-100 p-4">
      <div className="w-full max-w-sm">
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-8">
          {/* Logo */}
          <div className="flex justify-center mb-6">
            <div className="w-14 h-14 rounded-2xl bg-emerald-600 flex items-center justify-center shadow-lg">
              <svg viewBox="0 0 24 24" className="w-8 h-8 text-white" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <path d="M14 2v6h6" />
                <path d="M16 13H8" />
                <path d="M16 17H8" />
                <path d="M10 9H8" />
              </svg>
            </div>
          </div>
          <h1 className="text-xl font-bold text-center text-slate-900 mb-1">Aplikasi Kasir Toko</h1>
          <p className="text-sm text-slate-500 text-center mb-8">Masuk untuk memulai transaksi</p>

          {serverError && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3 mb-4 flex items-center gap-2">
              <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="mb-4">
              <label className="form-label" htmlFor="username">Username</label>
              <input
                id="username"
                type="text"
                className={`form-input ${errors.username ? 'border-red-400 focus:border-red-500 focus:ring-red-200' : ''}`}
                placeholder="Masukkan username"
                value={username}
                onChange={(e) => { setUsername(e.target.value); setErrors((prev) => ({ ...prev, username: '' })) }}
                autoFocus
              />
              {errors.username && <p className="text-red-600 text-xs mt-1">{errors.username}</p>}
            </div>
            <div className="mb-6">
              <label className="form-label" htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                className={`form-input ${errors.password ? 'border-red-400 focus:border-red-500 focus:ring-red-200' : ''}`}
                placeholder="Masukkan password"
                value={password}
                onChange={(e) => { setPassword(e.target.value); setErrors((prev) => ({ ...prev, password: '' })) }}
              />
              {errors.password && <p className="text-red-600 text-xs mt-1">{errors.password}</p>}
            </div>
            <button type="submit" className="btn-primary w-full py-2.5 text-base">Masuk</button>
          </form>

          <p className="text-xs text-slate-400 text-center mt-6">
            Demo: <span className="font-medium text-slate-500">kasir</span> / <span className="font-medium text-slate-500">kasir123</span>
          </p>
        </div>
      </div>
    </div>
  )
}
