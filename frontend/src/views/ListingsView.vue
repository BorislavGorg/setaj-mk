<template>
  <div class="page-wrap">

    <!-- Минималистички банер -->
    <div class="banner">
      <!-- Декоративна патека со точки (симболизира пешачење) -->
      <svg class="banner-deco" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 200" preserveAspectRatio="none">
        <path d="M0,140 Q360,60 720,120 T1440,90"
              fill="none" stroke="rgba(255,255,255,0.25)" stroke-width="2" stroke-dasharray="4 12"/>
        <path d="M0,160 Q360,100 720,150 T1440,130"
              fill="none" stroke="rgba(255,255,255,0.15)" stroke-width="2" stroke-dasharray="4 12"/>
      </svg>

      <div class="banner-content">
        <span class="banner-label">📍 СМЕСТУВАЊА</span>
        <h2 class="section-title">Сите Сместувања</h2>
        <p class="slogan">Истражи ги најубавите рурални катчиња на Македонија</p>
      </div>

      <!-- Wave decoration на дното -->
      <svg class="banner-wave" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 60" preserveAspectRatio="none">
        <path d="M0,30 C360,55 720,5 1080,30 C1260,42 1380,18 1440,30 L1440,60 L0,60 Z" fill="var(--c-bg)"/>
      </svg>
    </div>

    <!-- Хоризонтален филтер бар -->
    <div class="filter-bar">

      <!-- Ред 1: Текстуални филтри -->
      <div class="filter-row">
        <div class="filter-item grow-2">
          <label class="f-label">Пребарај</label>
          <input v-model="search" type="text" placeholder="Наслов на сместување..." class="f-input" />
        </div>
        <div class="filter-item">
          <label class="f-label">Локација</label>
          <select v-model="location" class="f-input">
            <option value="">Сите локации</option>
            <option v-for="loc in uniqueLocations" :key="loc" :value="loc">{{ loc }}</option>
          </select>
        </div>
        <div class="filter-item">
          <label class="f-label">Тип на домаќин</label>
          <select v-model="badge" class="f-input">
            <option value="">Сите</option>
            <option value="СУПЕР ДОМАЌИН">Супер Домаќин</option>
            <option value="СУПЕР БРЗ ДОМАЌИН">Супер Брз Домаќин</option>
          </select>
        </div>
        <div class="filter-item">
          <label class="f-label">Сортирај</label>
          <select v-model="sortBy" class="f-input">
            <option value="default">Препорачано</option>
            <option value="top-rated">Најоценети</option>
            <option value="price-asc">Цена (евтини прво)</option>
            <option value="price-desc">Цена (скапи прво)</option>
            <option value="name-asc">Име (А-Ш)</option>
          </select>
        </div>
      </div>

      <!-- Ред 2: Бројчени филтри -->
      <div class="filter-row">
        <div class="filter-item">
          <label class="f-label">Цена (ден/ноќ) <span v-if="pricePending" class="hint">се пресметува…</span></label>
          <div class="range-row">
            <input v-model.number="priceMinInput" type="number" placeholder="Од" class="f-input small" min="0" />
            <input v-model.number="priceMaxInput" type="number" placeholder="До" class="f-input small" min="0" />
          </div>
        </div>
        <div class="filter-item">
          <label class="f-label">Макс. Капацитет</label>
          <div class="range-row">
            <input v-model.number="capacityMin" type="number" placeholder="Од" class="f-input small" min="0" />
            <input v-model.number="capacityMax" type="number" placeholder="До" class="f-input small" min="0" />
          </div>
        </div>
        <div class="filter-item">
          <label class="f-label">Кревети</label>
          <div class="range-row">
            <input v-model.number="bedsMin" type="number" placeholder="Од" class="f-input small" min="0" />
            <input v-model.number="bedsMax" type="number" placeholder="До" class="f-input small" min="0" />
          </div>
        </div>
      </div>

      <!-- Ред 3: Amenity chips + reset -->
      <div class="filter-row amenities-row">
        <span class="row-label">Погодности:</span>
        <div class="chips-wrap">
          <button
            v-for="a in amenityOptions"
            :key="a.key"
            type="button"
            class="amen-chip"
            :class="{ on: amenities[a.key] }"
            @click="toggleAmenity(a.key)"
          >
            <span>{{ a.label }}</span>
          </button>
        </div>
        <button class="btn-reset" @click="resetFilters">Ресетирај</button>
      </div>

    </div>

    <!-- Главна содржина -->
    <main class="main-content">

      <div class="results-bar">
        <p class="count">
          Пронајдени: <strong>{{ sortedFiltered.length }}</strong> сместувања
          <span v-if="sortBy === 'top-rated'" class="sort-badge">Најоценети</span>
          <span v-if="isLoadingPages" class="loading-more">
            <span class="spinner-dot"></span>
            Се вчитуваат уште сместувања во позадина...
          </span>
          <span v-else-if="loadingAmenities" class="loading-amenities">
            Се вчитуваат филтри... ({{ amenitiesLoaded }}/{{ listings.length }})
          </span>
        </p>
      </div>

      <div v-if="loading" class="loading">Се вчитува...</div>
      <div v-else-if="paginated.length === 0" class="no-results">
        😔 Нема резултати за овие филтри.
      </div>
      <div v-else class="grid">
        <ListingCard
            v-for="listing in paginated"
            :key="listing.id"
            :listing="listing"
            @updated="fetchListings"
            @deleted="fetchListings"
        />
      </div>

      <!-- Пагинација -->
      <div class="pagination" v-if="totalPages > 1">
        <button @click="goTo(currentPage - 1)" :disabled="currentPage === 1" class="page-btn">‹</button>
        <template v-for="p in totalPages" :key="p">
          <button
            v-if="p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1"
            @click="goTo(p)"
            class="page-btn"
            :class="{ active: p === currentPage }"
          >{{ p }}</button>
          <span v-else-if="p === 2 && currentPage > 3" class="dots">…</span>
          <span v-else-if="p === totalPages - 1 && currentPage < totalPages - 2" class="dots">…</span>
        </template>
        <button @click="goTo(currentPage + 1)" :disabled="currentPage === totalPages" class="page-btn">›</button>
      </div>
    </main>

  </div>
</template>

<script>
import ListingCard from '../components/ListingCard.vue'
import { ratings, ratingsState } from '../stores/ratings'

export default {
  components: { ListingCard },

  data() {
    return {
      listings: [],
      loading: true,
      isLoadingPages: false,   // додека backend ги вчитува сите страни
      amenitiesLoading: false, // додека backend вади amenities за филтрите
      currentPage: 1,
      perPage: 21,
      ratingsState,

      // Филтри
      search: '',
      location: '',
      badge: '',
      sortBy: 'default',
      priceMin: null,
      priceMax: null,
      priceMinInput: null,
      priceMaxInput: null,
      pricePending: false,
      priceDebounceTimer: null,
      capacityMin: null,
      capacityMax: null,
      bedsMin: null,
      bedsMax: null,
      amenities: {
        hasWifi: false,
        hasParking: false,
        hasPool: false,
        hasAC: false,
        hasSauna: false,
        hasJacuzzi: false,
        hasKitchen: false,
        isPetFriendly: false,
      },

      // Само amenities кои се споменуваат во насловот
      amenityOptions: [
        { key: 'hasWifi',      icon: '📶', label: 'Wi-Fi' },
        { key: 'hasParking',   icon: '🅿️', label: 'Паркинг' },
        { key: 'hasPool',      icon: '🏊', label: 'Базен' },
        { key: 'hasAC',        icon: '❄️', label: 'Клима / Греење' },
        { key: 'hasSauna',     icon: '🧖', label: 'Сауна' },
        { key: 'hasJacuzzi',   icon: '🛁', label: 'Џакузи' },
        { key: 'hasKitchen',   icon: '🍳', label: 'Кујна' },
        { key: 'isPetFriendly',icon: '🐾', label: 'Pet Friendly' },
      ]
    }
  },

  computed: {
    amenitiesLoaded() {
      return this.listings.filter(l => l.amenities).length
    },
    loadingAmenities() {
      // Серверот кажува дали background preload-от е готов (посигурно од локално броење)
      return this.amenitiesLoading
    },

    uniqueLocations() {
      const locs = this.listings
        .map(l => l.location)
        .filter(l => l && l.trim())
      return [...new Set(locs)].sort()
    },

    filtered() {
      return this.listings.filter(l => {
        const text = ((l.title || '') + ' ' + (l.description || '') + ' ' + (l.location || '')).toLowerCase()

        // Пребарување
        if (this.search && !text.includes(this.search.toLowerCase())) return false

        // Локација
        if (this.location && !(l.location || '').toLowerCase().includes(this.location.toLowerCase())) return false

        // Badge
        if (this.badge && !(l.badge || '').includes(this.badge)) return false

        // Цена — извлекуваме само цифри, comma како thousands separator
        // "1,900.00 ден" → 1900 | "Цена од 2,976.00 ден" → 2976
        let priceNum = null
        if (l.price) {
          // Извлечи прв број (со евентуални запирки/точки)
          const match = l.price.match(/[\d,]+\.?\d*/)
          if (match) {
            priceNum = parseFloat(match[0].replace(/,/g, ''))
          }
        }
        if (this.priceMin && priceNum != null && priceNum < this.priceMin) return false
        if (this.priceMax && priceNum != null && priceNum > this.priceMax) return false

        // Amenities — од вчитани detail флагови
        const activeAmenities = Object.keys(this.amenities).filter(k => this.amenities[k])
        if (activeAmenities.length > 0) {
          // Ако огласот нема ниту еден amenity флаг — исклучи го
          if (!l.amenities) return false
          for (const key of activeAmenities) {
            if (!l.amenities[key]) return false
          }
        }

        // Капацитет
        if (this.capacityMin || this.capacityMax) {
          if (!l.amenities) return false
          const cap = l.amenities.maxCapacity || 0
          if (this.capacityMin && cap < this.capacityMin) return false
          if (this.capacityMax && cap > this.capacityMax) return false
        }

        // Кревети
        if (this.bedsMin || this.bedsMax) {
          if (!l.amenities) return false
          const beds = l.amenities.bedsCount || 0
          if (this.bedsMin && beds < this.bedsMin) return false
          if (this.bedsMax && beds > this.bedsMax) return false
        }

        return true
      })
    },

    sortedFiltered() {
      // touch за reactivity
      this.ratingsState.version
      const arr = [...this.filtered]
      const numPrice = (l) => {
        if (!l.price) return Infinity
        const m = l.price.match(/[\d,]+\.?\d*/)
        if (!m) return Infinity
        return parseFloat(m[0].replace(/,/g, ''))
      }

      if (this.sortBy === 'top-rated') {
        arr.sort((a, b) => {
          const ra = ratings.get('listing', a.id)
          const rb = ratings.get('listing', b.id)
          // Без рејтинг → на дно
          if (rb.count === 0 && ra.count === 0) return 0
          if (rb.count === 0) return -1
          if (ra.count === 0) return 1
          if (rb.avg !== ra.avg) return rb.avg - ra.avg
          return rb.count - ra.count
        })
      } else if (this.sortBy === 'price-asc') {
        arr.sort((a, b) => numPrice(a) - numPrice(b))
      } else if (this.sortBy === 'price-desc') {
        arr.sort((a, b) => numPrice(b) - numPrice(a))
      } else if (this.sortBy === 'name-asc') {
        arr.sort((a, b) => (a.title || '').localeCompare(b.title || '', 'mk'))
      }
      // default = редоследот од API
      return arr
    },

    totalPages() {
      return Math.ceil(this.sortedFiltered.length / this.perPage)
    },

    paginated() {
      const start = (this.currentPage - 1) * this.perPage
      return this.sortedFiltered.slice(start, start + this.perPage)
    }
  },

  watch: {
    search()    { this.currentPage = 1 },
    location()  { this.currentPage = 1 },
    badge()     { this.currentPage = 1 },
    sortBy()    { this.currentPage = 1 },
    priceMin()    { this.currentPage = 1 },
    priceMax()    { this.currentPage = 1 },

    // Debounce: чекаме 500ms по последниот keystroke пред да филтрираме
    priceMinInput() { this.debouncePrice() },
    priceMaxInput() { this.debouncePrice() },
    capacityMin() { this.currentPage = 1 },
    capacityMax() { this.currentPage = 1 },
    bedsMin()     { this.currentPage = 1 },
    bedsMax()     { this.currentPage = 1 },
    amenities: { deep: true, handler() { this.currentPage = 1 } }
  },

  methods: {
    goTo(page) {
      if (page < 1 || page > this.totalPages) return
      this.currentPage = page
      window.scrollTo({ top: 0, behavior: 'smooth' })
    },

    toggleAmenity(key) {
      this.amenities[key] = !this.amenities[key]
    },

    debouncePrice() {
      this.pricePending = true
      if (this.priceDebounceTimer) clearTimeout(this.priceDebounceTimer)
      this.priceDebounceTimer = setTimeout(() => {
        this.priceMin = this.priceMinInput
        this.priceMax = this.priceMaxInput
        this.pricePending = false
      }, 500)
    },

    async fetchListings() {
      const res = await fetch('http://localhost:3000/api/listings')
      const data = await res.json()
      this.listings = data.listings
      this.isLoadingPages = !!data.isLoading          // ⬅ true додека backend вчитува страни
      this.amenitiesLoading = !!data.amenitiesLoading // ⬅ true додека се вадат филтер-податоци
    },

    resetFilters() {
      this.search = ''
      this.location = ''
      this.badge = ''
      this.sortBy = 'default'
      this.priceMin = null
      this.priceMax = null
      this.priceMinInput = null
      this.priceMaxInput = null
      this.capacityMin = null
      this.capacityMax = null
      this.bedsMin = null
      this.bedsMax = null
      Object.keys(this.amenities).forEach(k => this.amenities[k] = false)
      this.currentPage = 1
    }
  },

  async mounted() {
    await this.fetchListings()
    this.loading = false

    // Polling — освежи на секои 3 сек додека:
    //  (а) backend сè уште вчитува нови страни, ИЛИ
    //  (б) amenities за detail не се вчитани
    this.pollInterval = setInterval(async () => {
      if (this.isLoadingPages || this.loadingAmenities) {
        await this.fetchListings()
      } else {
        clearInterval(this.pollInterval)
        this.pollInterval = null
      }
    }, 3000)
  },

  beforeUnmount() {
    if (this.pollInterval) clearInterval(this.pollInterval)
  }
}
</script>

<style scoped>
/* ── Главен layout (хоризонтален, со padding лево/десно) ── */
.page-wrap {
  width: 100%;
  box-sizing: border-box;
  background: var(--c-bg);
  min-height: 100vh;
  padding: 0 0 3rem;
}

/* ── Минималистички банер ── */
.banner {
  position: relative;
  width: 100%;
  background: linear-gradient(135deg,
    var(--c-primary) 0%,
    var(--c-primary-light) 60%,
    var(--c-accent) 100%);
  padding: 3.5rem 10% 4.5rem;
  margin-bottom: 2.5rem;
  overflow: hidden;
}

/* Декоративни линии */
.banner-deco {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

/* Wave decoration на дното */
.banner-wave {
  position: absolute;
  bottom: -1px;
  left: 0;
  width: 100%;
  height: 60px;
  pointer-events: none;
  z-index: 2;
}

.banner-content {
  position: relative;
  z-index: 3;
  text-align: center;
}

.banner-label {
  display: inline-block;
  background: rgba(255,255,255,0.18);
  border: 1px solid rgba(255,255,255,0.35);
  color: white;
  padding: 0.4rem 1.1rem;
  border-radius: 25px;
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 1.5px;
  margin-bottom: 1.2rem;
}

.section-title {
  font-size: 2.8rem;
  color: white;
  margin: 0 0 0.7rem;
  font-family: 'Georgia', serif;
  font-weight: 700;
  letter-spacing: 0.5px;
  text-shadow: 0 2px 12px rgba(0,0,0,0.25);
  line-height: 1.1;
}
.slogan {
  color: rgba(255,255,255,0.95);
  font-size: 1.15rem;
  margin: 0;
  font-style: italic;
  font-weight: 400;
  text-shadow: 0 1px 8px rgba(0,0,0,0.2);
}

/* Results bar (помеѓу филтер и картички — десно подреден) */
.results-bar {
  margin-bottom: 1.2rem;
  padding: 0.4rem 0.2rem;
  text-align: right;
}
.count {
  color: var(--c-text);
  font-size: 0.95rem;
  margin: 0;
}
.count strong {
  color: var(--c-primary);
  font-size: 1.05rem;
}
.loading-amenities {
  display: inline-block;
  margin-left: 0.8rem;
  font-size: 0.85rem;
  color: var(--c-gold);
  font-weight: 600;
}

/* Прогресивно вчитување на страни */
.loading-more {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  margin-left: 0.8rem;
  font-size: 0.85rem;
  color: var(--c-accent-dark);
  font-weight: 600;
  background: linear-gradient(135deg, #e8f5f3, #d1faf5);
  padding: 0.3rem 0.8rem;
  border-radius: 16px;
  border: 1px solid var(--c-accent);
}
.spinner-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--c-accent);
  animation: pulse-dot 1.2s ease-in-out infinite;
}
@keyframes pulse-dot {
  0%, 100% { opacity: 0.4; transform: scale(0.85); }
  50%      { opacity: 1;   transform: scale(1.15); }
}
.sort-badge {
  display: inline-block;
  margin-left: 0.8rem;
  background: linear-gradient(135deg, #fff8e1, #ffeaa7);
  color: #4a3500;
  border: 1px solid #f0b542;
  padding: 0.2rem 0.7rem;
  border-radius: 12px;
  font-size: 0.8rem;
  font-weight: 700;
}

/* ── Хоризонтален филтер бар ── */
.filter-bar {
  background: var(--c-card);
  border: 1px solid var(--c-border);
  border-radius: 14px;
  padding: 1.2rem 1.4rem;
  margin: 0 10% 1.8rem;
  box-shadow: var(--shadow-sm);
}

.filter-row {
  display: flex;
  gap: 1rem;
  margin-bottom: 1rem;
  flex-wrap: wrap;
}
.filter-row:last-child { margin-bottom: 0; }

.filter-item {
  flex: 1 1 200px;
  min-width: 0;
}
.filter-item.grow-2 { flex: 2 1 280px; }

.f-label {
  display: block;
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--c-text-muted);
  margin-bottom: 0.35rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}
.hint {
  color: var(--c-accent);
  font-weight: normal;
  text-transform: none;
  margin-left: 0.4rem;
  font-size: 0.85em;
}

.f-input {
  width: 100%;
  padding: 0.6rem 0.85rem;
  border: 1.5px solid var(--c-border);
  border-radius: 8px;
  font-size: 0.92rem;
  box-sizing: border-box;
  outline: none;
  transition: border-color 0.2s;
  background: var(--c-bg);
  color: var(--c-text);
}
.f-input:focus { border-color: var(--c-primary); background: white; }
.f-input.small { flex: 1; min-width: 0; }

.range-row { display: flex; gap: 0.4rem; }

/* ── Amenity chips row ── */
.amenities-row {
  align-items: center;
  border-top: 1px solid var(--c-border);
  padding-top: 1rem;
  margin-top: 0.3rem;
}
.row-label {
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--c-text-muted);
  white-space: nowrap;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}
.chips-wrap {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  flex: 1;
}

.amen-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.5rem 0.95rem;
  background: var(--c-bg);
  border: 1.5px solid var(--c-border);
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: 500;
  color: var(--c-text);
  cursor: pointer;
  transition: all 0.15s;
  white-space: nowrap;
}
.amen-chip:hover {
  border-color: var(--c-primary);
  color: var(--c-primary);
}
.amen-chip.on {
  background: var(--c-primary);
  border-color: var(--c-primary);
  color: white;
  font-weight: 600;
  box-shadow: 0 2px 6px rgba(44,95,124,0.3);
}

.btn-reset {
  background: none;
  border: 1.5px solid var(--c-border);
  border-radius: 20px;
  padding: 0.5rem 1.1rem;
  font-size: 0.85rem;
  color: var(--c-text-muted);
  cursor: pointer;
  transition: all 0.2s;
  white-space: nowrap;
  font-weight: 600;
}
.btn-reset:hover {
  border-color: var(--c-accent);
  color: var(--c-accent-dark);
  background: var(--c-bg-soft);
}

/* ── Главна содржина ── */
.main-content {
  width: 100%;
  padding: 0 10%;
  box-sizing: border-box;
}

.grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1.5rem;
}

.no-results {
  text-align: center;
  padding: 4rem;
  font-size: 1.2rem;
  color: var(--c-text-light);
}

.loading {
  text-align: center;
  font-size: 1.2rem;
  color: var(--c-text-muted);
  padding: 3rem;
}

/* Пагинација */
.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 0.4rem;
  margin: 2.5rem 0 0.5rem;
  flex-wrap: wrap;
}
.page-btn {
  min-width: 40px;
  height: 40px;
  padding: 0 0.8rem;
  border: 1.5px solid var(--c-border);
  background: var(--c-card);
  border-radius: 8px;
  font-size: 0.95rem;
  cursor: pointer;
  color: var(--c-text);
  transition: all 0.15s;
}
.page-btn:hover:not(:disabled) { border-color: var(--c-primary); color: var(--c-primary); }
.page-btn.active { background: var(--c-primary); border-color: var(--c-primary); color: white; font-weight: 700; }
.page-btn:disabled { opacity: 0.35; cursor: not-allowed; }
.dots { padding: 0 0.3rem; color: var(--c-text-light); }

/* Респонзивно */
@media (max-width: 1100px) {
  .filter-bar { margin: 0 4% 1.5rem; }
  .main-content { padding: 0 4%; }
  .banner { padding: 3rem 4% 3.5rem; }
  .grid { grid-template-columns: repeat(2, 1fr); }
}
@media (max-width: 700px) {
  .filter-bar { margin: 0 1rem 1.5rem; }
  .main-content { padding: 0 1rem; }
  .banner { padding: 2.5rem 1rem 3rem; }
  .section-title { font-size: 2rem; }
  .slogan { font-size: 1rem; }
  .grid { grid-template-columns: 1fr; }
  .filter-item { flex: 1 1 100%; }
  .amenities-row { flex-direction: column; align-items: stretch; }
  .row-label { margin-bottom: 0.3rem; }
}
</style>
