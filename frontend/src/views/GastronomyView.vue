<template>
  <div class="gastro-page">

    <!-- Банер -->
    <div class="banner">
      <svg class="banner-deco" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 200" preserveAspectRatio="none">
        <!-- Декоративни прибор иконки распрснати -->
        <g fill="rgba(255,255,255,0.18)" font-size="24">
          <text x="120" y="60">🍷</text>
          <text x="280" y="100">🍽️</text>
          <text x="450" y="50">🍴</text>
          <text x="620" y="120">🥖</text>
          <text x="780" y="60">🧀</text>
          <text x="950" y="110">🥗</text>
          <text x="1120" y="50">🍇</text>
          <text x="1280" y="100">🍷</text>
        </g>
        <path d="M0,150 Q360,100 720,150 T1440,140"
              fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="2" stroke-dasharray="4 8"/>
      </svg>
      <div class="banner-content">
        <span class="banner-label">🍽️ ГАСТРОНОМИЈА</span>
        <h2 class="banner-title">Македонски Вкусови</h2>
        <p class="banner-slogan">Откриј ресторани со автентична македонска кујна</p>
      </div>
      <svg class="banner-wave" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 60" preserveAspectRatio="none">
        <path d="M0,30 C360,55 720,5 1080,30 C1260,42 1380,18 1440,30 L1440,60 L0,60 Z" fill="var(--c-bg)"/>
      </svg>
    </div>

    <!-- Layout: sidebar + cards -->
    <div class="page-wrap">

      <!-- Sidebar филтер: само листа на градови -->
      <aside class="sidebar">
        <h3 class="filter-title">Градови</h3>
        <p class="filter-sub">Изберете град за филтрирање</p>

        <ul class="cities-list">
          <li
            v-for="c in cities"
            :key="c.name"
            :class="{ active: selectedCity === c.name }"
          >
            <span class="city-info">
              <span class="city-name">{{ c.name }}</span>
              <span class="city-count">{{ c.count }}</span>
            </span>
            <button
              class="city-select"
              :class="{ selected: selectedCity === c.name }"
              @click="selectedCity = selectedCity === c.name ? '' : c.name"
            >
              {{ selectedCity === c.name ? 'Избран' : 'Избери' }}
            </button>
          </li>
        </ul>

        <button class="btn-reset" @click="resetFilters">Ресетирај филтри</button>
      </aside>

      <!-- Главна содржина -->
      <main class="main-content">

        <!-- Search bar над картичките -->
        <div class="top-search">
          <div class="search-wrap">
            <span class="search-icon">🔍</span>
            <input
              v-model="search"
              type="text"
              placeholder="Пребарај ресторан по име..."
              class="search-input"
            />
          </div>
        </div>

        <div class="results-info">
          <p class="count">
            <strong>{{ filtered.length }}</strong> {{ filtered.length === 1 ? 'ресторан' : 'ресторани' }}
            <span v-if="selectedCity"> во <strong>{{ selectedCity }}</strong></span>
            <span v-if="isLoading" class="loading-more">⏳ Се вчитуваат уште...</span>
          </p>
        </div>

        <div v-if="loading" class="loading">Се вчитува...</div>
        <div v-else-if="filtered.length === 0" class="no-results">
          😔 Нема ресторани за избраните филтри.
        </div>
        <div v-else class="grid">
          <div
            v-for="g in paginated"
            :key="g.id"
            class="card-wrap"
          >
          <RouterLink
            :to="`/gastronomy/${g.id}`"
            class="g-card"
          >
            <button
              class="fav-btn"
              :class="{ active: isFav(g.id) }"
              @click.stop.prevent="toggleFav(g)"
              :title="isFav(g.id) ? 'Отстрани од омилени' : 'Додај во омилени'"
            >{{ isFav(g.id) ? '♥' : '♡' }}</button>
            <span v-if="g.isFeatured" class="featured-badge">⭐ {{ $lang.lang === 'en' ? 'Featured' : 'Препорачано' }}</span>
            <img :src="g.image" :alt="g.title" class="g-img" />
            <div class="g-body">
              <span v-if="hostBadge(g.badge)" class="host-badge" :class="hostBadge(g.badge).cls">
                ⭐ {{ $tdyn(hostBadge(g.badge).text) }}
              </span>
              <p class="g-location" v-if="g.location">
                <span class="loc-icon">🧭</span>
                <span class="loc-text">{{ $tdyn(g.location) }}</span>
              </p>
              <h3 class="g-title">{{ $tdyn(g.title) }}</h3>
              <div v-if="ratingFor(g.id).count > 0" class="card-rating">
                <span class="cr-stars">
                  <span v-for="n in 5" :key="n" class="cr-star" :class="{ filled: ratingFor(g.id).avg >= n - 0.5 }">★</span>
                </span>
                <span class="cr-num">{{ ratingFor(g.id).avg }}</span>
                <span class="cr-count">({{ ratingFor(g.id).count }})</span>
              </div>
              <span class="btn-explore">{{ $lang.lang === 'en' ? 'View →' : 'Разгледај →' }}</span>
            </div>
          </RouterLink>

          <!-- Admin контроли -->
          <div v-if="authState.isAdmin" class="admin-controls">
            <button @click.stop.prevent="openEdit(g)" class="adm-btn edit" title="Уреди">✏️</button>
            <button @click.stop.prevent="confirmDelete(g)" class="adm-btn delete" title="Избриши">🗑️</button>
          </div>
          </div>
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

    <!-- Edit модал за ресторан (admin) — без поле за цена -->
    <Teleport to="body">
      <div v-if="editing" class="edit-overlay" @click="editing = false">
        <div class="edit-card" @click.stop>
          <button class="edit-close" @click="editing = false">&times;</button>
          <div class="edit-header gastro">
            <span class="edit-icon">🍽️</span>
            <div>
              <h2>Уреди Ресторан</h2>
              <p>Промени детали за овој ресторан</p>
            </div>
          </div>
          <form @submit.prevent="saveEdit">
            <div class="ef-group">
              <label>🏷️ Име на ресторан <span class="req">*</span></label>
              <input v-model="editForm.title" type="text" required placeholder="Етно ресторан Воденица" />
            </div>
            <div class="ef-row">
              <div class="ef-group">
                <label>📍 Град / Локација</label>
                <input v-model="editForm.location" type="text" placeholder="Битола" />
              </div>
              <div class="ef-group">
                <label>📞 Контакт телефон</label>
                <input v-model="editForm.phone" type="text" placeholder="+389 70 000 000" />
              </div>
            </div>
            <div class="ef-group">
              <label>🖼️ URL на главна слика</label>
              <input v-model="editForm.image" type="text" placeholder="https://..." />
            </div>
            <div class="ef-group">
              <label>📝 Опис на ресторанот</label>
              <textarea v-model="editForm.description" rows="5" placeholder="Опиши го ресторанот, кујна, специјалитети, амбиент..."></textarea>
            </div>
            <div class="ef-actions">
              <button type="button" @click="editing = false" class="ef-cancel">Откажи</button>
              <button type="submit" class="ef-save" :disabled="saving">
                {{ saving ? 'Се зачувува...' : '✅ Зачувај' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script>
import { favorites, favState } from '../stores/favorites'
import { authState, auth } from '../stores/auth'
import { ratings, ratingsState } from '../stores/ratings'

export default {
  name: 'GastronomyView',
  data() {
    return {
      gastronomies: [],
      loading: true,
      search: '',
      selectedCity: '',
      currentPage: 1,
      perPage: 15,
      isLoading: false,
      favState,
      authState,
      ratingsState,
      // Admin edit state
      editing: false,
      saving: false,
      editingId: null,
      editForm: { title: '', location: '', phone: '', image: '', description: '' }
    }
  },
  computed: {
    cities() {
      const counts = {}
      for (const g of this.gastronomies) {
        const c = (g.location || '').trim()
        if (!c) continue
        counts[c] = (counts[c] || 0) + 1
      }
      return Object.entries(counts)
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => a.name.localeCompare(b.name, 'mk'))
    },

    filtered() {
      return this.gastronomies.filter(g => {
        const text = (g.title + ' ' + (g.description || '') + ' ' + (g.location || '')).toLowerCase()
        if (this.search && !text.includes(this.search.toLowerCase())) return false
        if (this.selectedCity && (g.location || '').toLowerCase() !== this.selectedCity.toLowerCase()) return false
        return true
      })
    },

    totalPages() {
      return Math.ceil(this.filtered.length / this.perPage)
    },
    paginated() {
      const start = (this.currentPage - 1) * this.perPage
      return this.filtered.slice(start, start + this.perPage)
    }
  },
  watch: {
    search()       { this.currentPage = 1 },
    selectedCity() { this.currentPage = 1 }
  },
  methods: {
    hostBadge(badge) {
      const b = (badge || '').toUpperCase()
      if (b.includes('БРЗ')) return { text: 'СУПЕР БРЗ ДОМАЌИН', cls: 'hb-fast' }
      if (b.includes('ДОМАЌИН')) return { text: 'СУПЕР ДОМАЌИН', cls: 'hb-super' }
      return null
    },
    goTo(p) {
      if (p < 1 || p > this.totalPages) return
      this.currentPage = p
      window.scrollTo({ top: 0, behavior: 'smooth' })
    },
    resetFilters() {
      this.search = ''
      this.selectedCity = ''
      this.currentPage = 1
    },
    async fetchData() {
      const res = await fetch('http://localhost:3000/api/gastronomies')
      const data = await res.json()
      this.gastronomies = data.gastronomies || []
      this.isLoading = !!data.isLoading
    },
    isFav(id) {
      return favorites.isFavorite('gastronomy', id)
    },
    ratingFor(id) {
      this.ratingsState.version
      return ratings.get('gastronomy', id)
    },
    async toggleFav(g) {
      if (!authState.isLoggedIn) {
        this.$router.push(`/login?redirect=${encodeURIComponent(this.$route.fullPath)}&reason=favorite`)
        return
      }
      try {
        await favorites.toggle('gastronomy', g.id, {
          title: g.title,
          image: g.image,
          location: g.location
        })
      } catch (e) { /* ignore */ }
    },

    // ── Admin: едит ──
    openEdit(g) {
      this.editingId = g.id
      this.editForm = {
        title: g.title || '',
        location: g.location || '',
        phone: g.phone || '',
        image: g.image || '',
        description: g.description || ''
      }
      this.editing = true
    },
    async saveEdit() {
      this.saving = true
      try {
        const res = await fetch(`http://localhost:3000/api/gastronomy/${this.editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', ...auth.authHeader() },
          body: JSON.stringify(this.editForm)
        })
        const data = await res.json()
        if (data.success) {
          this.editing = false
          await this.fetchData()
        } else {
          alert('Грешка: ' + (data.error || 'Непозната'))
        }
      } catch (e) {
        alert('Грешка: ' + e.message)
      } finally {
        this.saving = false
      }
    },

    // ── Admin: бришење ──
    async confirmDelete(g) {
      if (!confirm(`Дали си сигурен дека сакаш да го избришеш ресторанот „${g.title}"?`)) return
      try {
        const res = await fetch(`http://localhost:3000/api/gastronomy/${g.id}`, {
          method: 'DELETE',
          headers: { ...auth.authHeader() }
        })
        const data = await res.json()
        if (data.success) {
          await this.fetchData()
        } else {
          alert('Грешка: ' + (data.error || 'Непозната'))
        }
      } catch (e) {
        alert('Грешка: ' + e.message)
      }
    }
  },
  async mounted() {
    await this.fetchData()
    this.loading = false
    this.pollInterval = setInterval(async () => {
      if (this.isLoading) {
        await this.fetchData()
      } else {
        clearInterval(this.pollInterval)
      }
    }, 2000)
  },
  beforeUnmount() {
    if (this.pollInterval) clearInterval(this.pollInterval)
  }
}
</script>

<style scoped>
.gastro-page { min-height: 100vh; background: var(--c-bg); }

/* Банер */
.banner {
  position: relative; width: 100%;
  background: linear-gradient(135deg, var(--c-primary) 0%, var(--c-primary-light) 60%, var(--c-accent) 100%);
  padding: 3.5rem 10% 4.5rem;
  overflow: hidden;
}
.banner-deco { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
.banner-wave { position: absolute; bottom: -1px; left: 0; width: 100%; height: 60px; pointer-events: none; z-index: 2; }
.banner-content { position: relative; z-index: 3; text-align: center; }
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
.banner-title {
  font-size: 2.8rem;
  color: white;
  margin: 0 0 0.7rem;
  font-family: 'Georgia', serif;
  font-weight: 700;
  text-shadow: 0 2px 12px rgba(0,0,0,0.25);
}
.banner-slogan {
  color: rgba(255,255,255,0.95);
  font-size: 1.15rem;
  margin: 0;
  font-style: italic;
  text-shadow: 0 1px 8px rgba(0,0,0,0.2);
}

/* ── Layout: sidebar + cards ── */
.page-wrap {
  display: flex;
  align-items: flex-start;
  gap: 1.5rem;
  padding: 2rem 1.5rem 3rem;
  width: 100%;
  box-sizing: border-box;
}

/* Sidebar */
.sidebar {
  width: 300px;
  min-width: 280px;
  background: var(--c-card);
  border: 1px solid var(--c-border);
  border-radius: 14px;
  padding: 1.5rem 1.3rem;
  box-shadow: var(--shadow-md);
  align-self: flex-start;
}
.filter-title {
  font-size: 1.2rem;
  font-weight: 700;
  color: var(--c-primary);
  margin: 0 0 0.3rem;
  font-family: 'Georgia', serif;
}
.filter-sub {
  font-size: 0.85rem;
  color: var(--c-text-muted);
  margin: 0 0 1.2rem;
  font-style: italic;
}

/* Cities list — без скрол, сите видливи */
.cities-list {
  list-style: none;
  padding: 0;
  margin: 0 0 1.2rem;
}
.cities-list li {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
  padding: 0.55rem 0.7rem;
  border-radius: 8px;
  font-size: 0.92rem;
  color: var(--c-text);
  border: 1px solid transparent;
  margin-bottom: 0.3rem;
  transition: all 0.15s;
}
.cities-list li:hover {
  background: var(--c-bg-soft);
  border-color: var(--c-border);
}
.cities-list li.active {
  background: var(--c-bg-soft);
  border-color: var(--c-primary);
}
.city-info {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex: 1;
  min-width: 0;
}
.city-name {
  font-weight: 600;
  color: var(--c-text);
}
.cities-list li.active .city-name { color: var(--c-primary); }
.city-count {
  background: var(--c-border);
  color: var(--c-text-muted);
  padding: 0.1rem 0.5rem;
  border-radius: 10px;
  font-size: 0.75rem;
  font-weight: 700;
}
.cities-list li.active .city-count {
  background: var(--c-primary);
  color: white;
}

.city-select {
  background: white;
  border: 1.5px solid var(--c-border);
  color: var(--c-text-muted);
  padding: 0.3rem 0.7rem;
  border-radius: 15px;
  font-size: 0.75rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s;
  white-space: nowrap;
}
.city-select:hover {
  border-color: var(--c-primary);
  color: var(--c-primary);
}
.city-select.selected {
  background: var(--c-primary);
  border-color: var(--c-primary);
  color: white;
}

/* Reset копче на дното */
.btn-reset {
  width: 100%;
  background: none;
  border: 1.5px solid var(--c-border);
  border-radius: 8px;
  padding: 0.65rem;
  font-size: 0.88rem;
  color: var(--c-text-muted);
  cursor: pointer;
  transition: all 0.2s;
  font-weight: 600;
}
.btn-reset:hover { border-color: var(--c-accent); color: var(--c-accent-dark); background: var(--c-bg-soft); }

/* Top search над cards */
.top-search {
  margin-bottom: 1.5rem;
  display: flex;
  justify-content: center;
}
.search-wrap {
  position: relative;
  max-width: 800px;
  width: 100%;
}
.search-icon {
  position: absolute;
  left: 1.5rem;
  top: 50%;
  transform: translateY(-50%);
  font-size: 1.4rem;
  pointer-events: none;
}
.search-input {
  width: 100%;
  padding: 1.2rem 1.5rem 1.2rem 3.6rem;
  border: 2px solid var(--c-border);
  border-radius: 35px;
  font-size: 1.1rem;
  background: white;
  color: var(--c-text);
  outline: none;
  transition: border-color 0.2s, box-shadow 0.2s;
  box-sizing: border-box;
  box-shadow: var(--shadow-md);
}
.search-input:focus {
  border-color: var(--c-primary);
  box-shadow: 0 0 0 4px rgba(44,95,124,0.15);
}
.search-input::placeholder {
  font-size: 1rem;
  color: var(--c-text-light);
}

/* Main content */
.main-content { flex: 1; min-width: 0; }
.results-info { margin-bottom: 1rem; }
.count {
  color: var(--c-text-muted);
  margin: 0;
  font-size: 0.95rem;
}
.count strong { color: var(--c-primary); font-weight: 700; }
.loading-more {
  color: var(--c-gold);
  font-weight: 600;
  margin-left: 0.6rem;
  font-size: 0.85rem;
}

.grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1.5rem;
}

/* Wrapper за admin контролите */
.card-wrap {
  position: relative;
  height: 100%;
}

/* Card */
.g-card {
  background: var(--c-card);
  border: 1px solid var(--c-border);
  border-radius: 12px;
  overflow: hidden;
  box-shadow: var(--shadow-sm);
  position: relative;
  transition: transform 0.2s, box-shadow 0.2s;
  display: flex;
  flex-direction: column;
  text-decoration: none;
  color: inherit;
  height: 100%;
}

/* Admin Edit/Delete контроли */
.admin-controls {
  position: absolute;
  top: 12px;
  left: 12px;
  display: flex;
  gap: 0.4rem;
  z-index: 5;
}
.adm-btn {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: none;
  cursor: pointer;
  font-size: 1rem;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 8px rgba(0,0,0,0.3);
  transition: all 0.2s;
}
.adm-btn.edit { background: rgba(255,255,255,0.95); color: var(--c-primary); }
.adm-btn.edit:hover { background: var(--c-primary); color: white; transform: scale(1.1); }
.adm-btn.delete { background: rgba(255,255,255,0.95); color: #c44; }
.adm-btn.delete:hover { background: #c44; color: white; transform: scale(1.1); }
.g-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-lg);
  border-color: var(--c-primary-light);
}
.g-img {
  width: 100%;
  height: 240px;
  object-fit: cover;
  transition: transform 0.4s;
}
.g-card:hover .g-img { transform: scale(1.05); }

.featured-badge {
  position: absolute;
  top: 12px;
  right: 60px;
  background: var(--c-accent);
  color: white;
  padding: 0.35rem 0.8rem;
  border-radius: 15px;
  font-size: 0.78rem;
  font-weight: 600;
  z-index: 1;
}

/* Heart / Favorite button */
.fav-btn {
  position: absolute;
  top: 12px;
  right: 12px;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: rgba(255,255,255,0.95);
  border: none;
  color: #555;
  font-size: 1.4rem;
  cursor: pointer;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 8px rgba(0,0,0,0.2);
  transition: transform 0.15s, background 0.15s, color 0.15s;
  line-height: 1;
}
.fav-btn:hover {
  transform: scale(1.12);
  color: var(--c-accent);
}
.fav-btn.active {
  background: var(--c-accent);
  color: white;
  box-shadow: 0 3px 10px rgba(13,148,136,0.5);
}

.g-body {
  padding: 1.2rem 1.1rem;
  display: flex;
  flex-direction: column;
  flex: 1;
}
.host-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.3rem 0.7rem;
  border-radius: 20px;
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.4px;
  margin-bottom: 0.6rem;
  align-self: flex-start;
  text-transform: uppercase;
  color: white;
}
.hb-fast {
  background: linear-gradient(135deg, var(--c-gold), #e0a020);
  color: #4a3500;
}
.hb-super { background: linear-gradient(135deg, var(--c-accent), var(--c-accent-dark)); }

.g-location {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  margin: 0 0 0.7rem;
  padding: 0.3rem 0.7rem 0.3rem 0.55rem;
  background: linear-gradient(135deg, var(--c-bg-soft), rgba(13,148,136,0.08));
  border: 1px solid var(--c-border);
  border-radius: 20px;
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--c-primary);
  width: fit-content;
  transition: all 0.2s;
}
.g-card:hover .g-location {
  background: linear-gradient(135deg, rgba(13,148,136,0.15), rgba(44,95,124,0.1));
  border-color: var(--c-accent);
}
.g-location .loc-icon {
  font-size: 0.95rem;
  color: var(--c-accent);
  line-height: 1;
}
.g-location .loc-text {
  text-transform: uppercase;
  font-size: 0.74rem;
  letter-spacing: 0.6px;
}
.g-title {
  font-size: 1.05rem;
  color: var(--c-primary);
  font-weight: 700;
  margin: 0 0 0.6rem;
  line-height: 1.35;
}

/* ⭐ Card rating */
.card-rating {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  margin-bottom: 0.7rem;
  font-size: 0.85rem;
  flex: 1;
}
.cr-stars { display: inline-flex; gap: 1px; }
.cr-star { color: #ddd; line-height: 1; }
.cr-star.filled { color: #f0b542; }
.cr-num { font-weight: 800; color: var(--c-text); margin-left: 0.2rem; }
.cr-count { color: var(--c-text-muted); font-size: 0.78rem; }
.btn-explore {
  display: block;
  margin: 0.4rem auto 0;
  padding: 0.55rem 1.4rem;
  background: var(--c-primary);
  color: white !important;
  font-size: 0.88rem;
  font-weight: 700;
  border-radius: 25px;
  text-align: center;
  transition: all 0.2s;
  box-shadow: 0 2px 6px rgba(44,95,124,0.25);
}
.g-card:hover .btn-explore {
  background: var(--c-accent);
  box-shadow: 0 4px 12px rgba(13,148,136,0.4);
  transform: translateY(-1px);
}

/* Loading / no results */
.loading, .no-results {
  text-align: center;
  padding: 3rem 1rem;
  color: var(--c-text-muted);
  font-size: 1.05rem;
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
  .grid { grid-template-columns: repeat(2, 1fr); }
}
@media (max-width: 850px) {
  .page-wrap { flex-direction: column; padding: 1rem 4% 3rem; }
  .sidebar { width: 100%; position: static; max-height: none; }
  .grid { grid-template-columns: repeat(2, 1fr); }
  .banner { padding: 2.5rem 4% 3rem; }
  .banner-title { font-size: 2rem; }
}
@media (max-width: 500px) {
  .grid { grid-template-columns: 1fr; }
}
</style>

<style>
/* ── Edit модал (глобален за Teleport) — gastro варијанта ── */
.edit-overlay {
  position: fixed; inset: 0;
  background: rgba(0,0,0,0.6);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
  z-index: 99999;
  display: flex; align-items: center; justify-content: center;
  padding: 1rem;
}
.edit-card {
  background: white;
  border-radius: 16px;
  padding: 1.8rem;
  max-width: 560px;
  width: 100%;
  position: relative;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 20px 60px rgba(0,0,0,0.4);
}
.edit-close {
  position: absolute;
  top: 12px; right: 16px;
  background: none; border: none;
  font-size: 1.8rem; color: #888;
  cursor: pointer; line-height: 1;
  z-index: 2;
}
.edit-close:hover { color: #333; }
.edit-header.gastro {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding-bottom: 1.2rem;
  margin-bottom: 1.2rem;
  border-bottom: 2px solid #0d9488;
}
.edit-header.gastro .edit-icon {
  font-size: 2.2rem;
  width: 56px; height: 56px;
  background: linear-gradient(135deg, #d1faf5, #99f6e4);
  border-radius: 14px;
  display: flex; align-items: center; justify-content: center;
}
.edit-header.gastro h2 {
  margin: 0;
  color: #2c5f7c;
  font-family: 'Georgia', serif;
  font-size: 1.4rem;
}
.edit-header.gastro p {
  margin: 0.2rem 0 0;
  font-size: 0.85rem;
  color: #5a6b7a;
  font-style: italic;
}
.ef-hint {
  background: #fff8e1;
  border: 1px solid #f0b542;
  color: #4a3500;
  padding: 0.7rem 1rem;
  border-radius: 10px;
  font-size: 0.85rem;
  margin: 0.8rem 0 0.5rem;
  line-height: 1.4;
}
</style>
