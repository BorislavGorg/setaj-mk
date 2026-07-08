// Прост auth store со localStorage
import { reactive } from 'vue'

const STORAGE_KEY = 'setaj_auth'
const API = 'http://localhost:3000'

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch { return null }
}

const stored = loadFromStorage()

export const authState = reactive({
  user: stored?.user || null,
  token: stored?.token || null,
  isLoggedIn: !!stored?.token,
  isAdmin: stored?.user?.role === 'admin',
  isHost: stored?.user?.role === 'host' || stored?.user?.role === 'admin',
  isUser: stored?.user?.role === 'user'
})

function persist() {
  if (authState.token) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ user: authState.user, token: authState.token }))
  } else {
    localStorage.removeItem(STORAGE_KEY)
  }
}

function setAuth(user, token) {
  authState.user = user
  authState.token = token
  authState.isLoggedIn = !!token
  authState.isAdmin = user?.role === 'admin'
  authState.isHost = user?.role === 'host' || user?.role === 'admin'
  authState.isUser = user?.role === 'user'
  persist()
}

function clearAuth() {
  setAuth(null, null)
}

export const auth = {
  state: authState,

  async login(username, password) {
    if (!username || !password) {
      throw new Error('Внесете корисничко име и лозинка')
    }
    let res
    try {
      res = await fetch(`${API}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: username.trim(),
          password: password
        })
      })
    } catch (e) {
      throw new Error('Не може да се поврзе со серверот. Проверете дали backend работи.')
    }

    let data
    try { data = await res.json() } catch { data = {} }

    if (!res.ok || !data.success) {
      throw new Error(data.error || `Грешка ${res.status}: Погрешни податоци за најава`)
    }
    setAuth(data.user, data.token)
    return data.user
  },

  async register(payload) {
    let res
    try {
      res = await fetch(`${API}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
    } catch (e) {
      throw new Error('Не може да се поврзе со серверот.')
    }

    let data
    try { data = await res.json() } catch { data = {} }

    if (!res.ok || !data.success) {
      throw new Error(data.error || 'Грешка при регистрација')
    }
    setAuth(data.user, data.token)
    return data.user
  },

  async logout() {
    if (authState.token) {
      try {
        await fetch(`${API}/api/auth/logout`, {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${authState.token}` }
        })
      } catch {}
    }
    clearAuth()
  },

  // Валидирај постоечки token при load на апликацијата
  // Ако backend-от е рестартиран, token е невалиден → автоматски одјави
  async validate() {
    if (!authState.token) return false
    try {
      const res = await fetch(`${API}/api/auth/me`, {
        headers: { 'Authorization': `Bearer ${authState.token}` }
      })
      if (!res.ok) {
        clearAuth()
        return false
      }
      const data = await res.json()
      if (data.success && data.user) {
        // Освежи user info ако е сменет
        authState.user = data.user
        authState.isAdmin = data.user.role === 'admin'
        authState.isHost = data.user.role === 'host' || data.user.role === 'admin'
        authState.isUser = data.user.role === 'user'
        persist()
        return true
      }
      clearAuth()
      return false
    } catch (e) {
      // Backend не работи — задржи го localState
      return null
    }
  },

  authHeader() {
    return authState.token ? { 'Authorization': `Bearer ${authState.token}` } : {}
  }
}
