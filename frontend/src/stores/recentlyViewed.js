// Tracking на неодамна гледани постови (localStorage)
import { reactive } from 'vue'

const STORAGE_KEY = 'setaj_recently_viewed'
const MAX_ITEMS = 10

function loadInitial() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch { return [] }
}

export const recentState = reactive({
  items: loadInitial()
})

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(recentState.items))
  } catch {}
}

export const recentlyViewed = {
  state: recentState,

  // Додава нова посета, отстранува дупликат и трим на 10
  track(type, id, snapshot = {}) {
    if (!type || !id) return
    // Извади постоечки запис со ист id+type
    recentState.items = recentState.items.filter(
      x => !(x.type === type && x.id === id)
    )
    recentState.items.unshift({
      type,
      id,
      title: snapshot.title || '',
      image: snapshot.image || '',
      location: snapshot.location || '',
      price: snapshot.price || '',
      visitedAt: new Date().toISOString()
    })
    if (recentState.items.length > MAX_ITEMS) {
      recentState.items = recentState.items.slice(0, MAX_ITEMS)
    }
    persist()
  },

  clear() {
    recentState.items = []
    persist()
  },

  remove(type, id) {
    recentState.items = recentState.items.filter(
      x => !(x.type === type && x.id === id)
    )
    persist()
  },

  // Линк до detail страна според type
  linkFor(item) {
    if (item.type === 'listing') return `/listing/${item.id}`
    if (item.type === 'adventure') return `/adventure/${item.id}`
    if (item.type === 'gastronomy') return `/gastronomy/${item.id}`
    return '/'
  }
}
