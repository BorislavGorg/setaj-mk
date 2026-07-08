// Rating систем — пресметува просечен рејтинг од локалните reviews
// Reviews се складираат под клуч: setaj_reviews_${type}_${id}
import { reactive } from 'vue'

// Cache за избегнување на скенирање на сите ревјуа постојано
const cache = new Map()  // key: `${type}:${id}` -> { avg, count }

// Reactive token што се менува кога било кој review се додава —
// computed свойства што го користат ќе се пресметаат повторно
export const ratingsState = reactive({
  version: 0
})

function reviewsKey(type, id) {
  return `setaj_reviews_${type}_${id}`
}

function readReviews(type, id) {
  try {
    const raw = localStorage.getItem(reviewsKey(type, id))
    return raw ? JSON.parse(raw) : []
  } catch { return [] }
}

export const ratings = {
  state: ratingsState,

  // Враќа { avg, count } — avg е број 0-5 со 1 децимала, count е број на ревјуа со rating
  get(type, id) {
    const k = `${type}:${id}`
    if (cache.has(k)) return cache.get(k)

    const list = readReviews(type, id)
    const withRating = list.filter(r => typeof r.rating === 'number' && r.rating > 0)
    if (withRating.length === 0) {
      const empty = { avg: 0, count: 0 }
      cache.set(k, empty)
      return empty
    }
    const sum = withRating.reduce((s, r) => s + r.rating, 0)
    const result = {
      avg: Math.round((sum / withRating.length) * 10) / 10,
      count: withRating.length
    }
    cache.set(k, result)
    return result
  },

  // Инвалидираj cache за конкретен item (по нов ревју)
  invalidate(type, id) {
    cache.delete(`${type}:${id}`)
    ratingsState.version++
  },

  // Целосен reset (на logout / clear)
  reset() {
    cache.clear()
    ratingsState.version++
  }
}
