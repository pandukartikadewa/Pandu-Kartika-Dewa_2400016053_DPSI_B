const AUTH_KEY = 'kasir_pos_current_user'

export const Auth = {
  login(username, password) {
    const users = JSON.parse(localStorage.getItem('kasir_pos_users') || '[]')
    const user = users.find((u) => u.username === username && u.password === password)
    if (user) {
      const session = { username: user.username, name: user.name, role: user.role }
      localStorage.setItem(AUTH_KEY, JSON.stringify(session))
      return { ok: true, user: session }
    }
    return { ok: false, error: 'Username atau password salah' }
  },

  logout() {
    localStorage.removeItem(AUTH_KEY)
  },

  getCurrent() {
    try {
      return JSON.parse(localStorage.getItem(AUTH_KEY))
    } catch {
      return null
    }
  },

  isAuthenticated() {
    return !!this.getCurrent()
  },
}
