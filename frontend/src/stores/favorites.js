// Wishlist / Favorites store
import { reactive } from 'vue'
import { authState, auth } from './auth'

const API = 'http://localhost:3000'

export const favState = reactive({
  items: [],  // Array<{type, id, snapshot, addedAt}>
  loaded: false
})

// Сет на „type:id" клучеви за бр проверка
function key(type, id) { return `${type}:${id}` }

export const favorites = {
  state: favState,

  isFavorite(type, id) {
    return favState.items.some(f => f.type === type && f.id === id)
  },

  count() {
    return favState.items.length
  },

  async load() {
    if (!authState.isLoggedIn) {
      favState.items = []
      favState.loaded = true
      return
    }
    try {
      const res = await fetch(`${API}/api/favorites`, {
        headers: { ...auth.authHeader() }
      })
      const data = await res.json()
      if (data.success) {
        favState.items = data.favorites || []
      }
    } catch (e) { /* ignore */ }
    favState.loaded = true
  },

  async add(type, id, snapshot) {
    if (!authState.isLoggedIn) throw new Error('Потребна е најава')
    try {
      const res = await fetch(`${API}/api/favorites`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...auth.authHeader() },
        body: JSON.stringify({ type, id, snapshot })
      })
      const data = await res.json()
      if (data.success) {
        // Optimistic update
        if (!this.isFavorite(type, id)) {
          favState.items.push({ type, id, snapshot, addedAt: new Date().toISOString() })
        }
        return true
      }
      throw new Error(data.error || 'Грешка')
    } catch (e) {
      throw e
    }
  },

  async remove(type, id) {
    if (!authState.isLoggedIn) return
    try {
      await fetch(`${API}/api/favorites/${type}/${id}`, {
        method: 'DELETE',
        headers: { ...auth.authHeader() }
      })
      favState.items = favState.items.filter(f => !(f.type === type && f.id === id))
    } catch (e) { /* ignore */ }
  },

  async toggle(type, id, snapshot) {
    if (this.isFavorite(type, id)) {
      await this.remove(type, id)
      return false
    } else {
      await this.add(type, id, snapshot)
      return true
    }
  },

  clearLocal() {
    favState.items = []
    favState.loaded = false
  }
}
