<template>
  <div class="adventures-page">

    <!-- Банер -->
    <div class="banner">
      <svg class="banner-deco" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 200" preserveAspectRatio="none">
        <!-- Зиг-заг линии (за авантури/планини) -->
        <path d="M0,120 L120,80 L240,130 L360,70 L480,120 L600,60 L720,110 L840,80 L960,130 L1080,70 L1200,120 L1320,80 L1440,110"
              fill="none" stroke="rgba(255,255,255,0.25)" stroke-width="2"/>
        <path d="M0,160 L160,130 L320,170 L480,120 L640,160 L800,110 L960,160 L1120,130 L1280,170 L1440,140"
              fill="none" stroke="rgba(255,255,255,0.15)" stroke-width="2"/>
        <!-- Декоративни ѕвезди -->
        <g fill="rgba(255,255,255,0.5)">
          <circle cx="180" cy="60" r="2"/>
          <circle cx="380" cy="40" r="2"/>
          <circle cx="780" cy="50" r="2.5"/>
          <circle cx="1180" cy="45" r="2"/>
        </g>
      </svg>
      <div class="banner-content">
        <span class="banner-label">🎢 АВАНТУРИ</span>
        <h2 class="banner-title">Доживеј авантура</h2>
        <p class="banner-slogan">Off-road тури, јавање, пешачења и многу повеќе</p>
      </div>
      <svg class="banner-wave" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 60" preserveAspectRatio="none">
        <path d="M0,30 C360,55 720,5 1080,30 C1260,42 1380,18 1440,30 L1440,60 L0,60 Z" fill="var(--c-bg)"/>
      </svg>
    </div>

    <!-- Search bar -->
    <div class="search-section">
      <div class="search-box">
        <span class="search-icon">🔍</span>
        <input
          v-model="search"
          type="text"
          placeholder="Пребарај авантура (јавање, off-road, тури...)..."
          class="search-input"
        />
      </div>
      <p class="results-count">
        <span class="dot">●</span>
        <strong>{{ filtered.length }}</strong> {{ filtered.length === 1 ? 'авантура достапна' : 'авантури достапни' }}
        <span v-if="isLoading" class="loading-more">⏳ Се вчитуваат уште...</span>
      </p>
    </div>

    <!-- Картички -->
    <main class="content">
      <div v-if="loading" class="loading">Се вчитува...</div>
      <div v-else-if="filtered.length === 0" class="no-results">
        😔 Нема резултати за „{{ search }}"
      </div>
      <div v-else class="grid">
        <div
          v-for="adv in paginated"
          :key="adv.id"
          class="card-wrap"
        >
        <RouterLink
          :to="`/adventure/${adv.id}`"
          class="adv-card"
        >
          <button
            class="fav-btn"
            :class="{ active: isFav(adv.id) }"
            @click.stop.prevent="toggleFav(adv)"
            :title="isFav(adv.id) ? 'Отстрани од омилени' : 'Додај во омилени'"
          >{{ isFav(adv.id) ? '♥' : '♡' }}</button>
          <span v-if="adv.isFeatured" class="featured-badge">⭐ {{ $lang.lang === 'en' ? 'Featured' : 'Препорачано' }}</span>
          <img :src="adv.image" :alt="adv.title" class="adv-img" />
          <div class="adv-body">
            <span v-if="hostBadge(adv.badge)" class="host-badge" :class="hostBadge(adv.badge).cls">
              ⭐ {{ $tdyn(hostBadge(adv.badge).text) }}
            </span>
            <p class="adv-location" v-if="adv.location">
              <span class="loc-icon">🧭</span>
              <span class="loc-text">{{ $tdyn(adv.location) }}</span>
            </p>
            <h3 class="adv-title">{{ $tdyn(adv.title) }}</h3>
            <div v-if="ratingFor(adv.id).count > 0" class="card-rating">
              <span class="cr-stars">
                <span v-for="n in 5" :key="n" class="cr-star" :class="{ filled: ratingFor(adv.id).avg >= n - 0.5 }">★</span>
              </span>
              <span class="cr-num">{{ ratingFor(adv.id).avg }}</span>
              <span class="cr-count">({{ ratingFor(adv.id).count }})</span>
            </div>
            <div class="adv-footer">
              <span class="adv-price" v-if="adv.price">{{ $tdyn(adv.price) }}</span>
              <span class="adv-price na" v-else>{{ $lang.lang === 'en' ? 'Contact the host 💬' : 'Контактирај го домаќинот 💬' }}</span>
              <span class="btn-explore">{{ $lang.lang === 'en' ? 'View →' : 'Разгледај →' }}</span>
            </div>
          </div>
        </RouterLink>

        <!-- Admin контроли -->
        <div v-if="authState.isAdmin" class="admin-controls">
          <button @click.stop.prevent="openEdit(adv)" class="adm-btn edit" title="Уреди">✏️</button>
          <button @click.stop.prevent="confirmDelete(adv)" class="adm-btn delete" title="Избриши">🗑️</button>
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

    <!-- Edit модал за авантура (admin) -->
    <Teleport to="body">
      <div v-if="editing" class="edit-overlay" @click="editing = false">
        <div class="edit-card" @click.stop>
          <button class="edit-close" @click="editing = false">&times;</button>
          <div class="edit-header">
            <span class="edit-icon">🎢</span>
            <div>
              <h2>Уреди Авантура</h2>
              <p>Промени детали за оваа авантура</p>
            </div>
          </div>
          <form @submit.prevent="saveEdit">
            <div class="ef-group">
              <label>🏷️ Наслов <span class="req">*</span></label>
              <input v-model="editForm.title" type="text" required placeholder="Off-road тура низ Шара" />
            </div>
            <div class="ef-row">
              <div class="ef-group">
                <label>📍 Локација</label>
                <input v-model="editForm.location" type="text" placeholder="Маврово" />
              </div>
              <div class="ef-group">
                <label>💰 Цена</label>
                <input v-model="editForm.price" type="text" placeholder="1.500 ден" />
              </div>
            </div>
            <div class="ef-group">
              <label>🖼️ URL на главна слика</label>
              <input v-model="editForm.image" type="text" placeholder="https://..." />
            </div>
            <div class="ef-group">
              <label>📝 Опис</label>
              <textarea v-model="editForm.description" rows="5" placeholder="Опиши ја авантурата, што е вклучено, времетраење..."></textarea>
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
  name: 'AdventuresView',
  data() {
    return {
      adventures: [],
      loading: true,
      search: '',
      currentPage: 1,
      perPage: 12,
      isLoading: false,
      favState,
      authState,
      ratingsState,
      // Admin edit state
      editing: false,
      saving: false,
      editingId: null,
      editForm: { title: '', location: '', price: '', image: '', description: '' }
    }
  },
  computed: {
    filtered() {
      if (!this.search) return this.adventures
      const s = this.search.toLowerCase()
      return this.adventures.filter(a =>
        (a.title || '').toLowerCase().includes(s) ||
        (a.location || '').toLowerCase().includes(s) ||
        (a.description || '').toLowerCase().includes(s)
      )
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
    search() { this.currentPage = 1 }
  },
  methods: {
    hostBadge(badge) {
      const b = (badge || '').toUpperCase()
      if (b.includes('БРЗ')) return { text: 'СУПЕР БРЗ ДОМАЌИН', cls: 'hb-fast' }
      if (b.includes('ДОМАЌИН')) return { text: 'СУПЕР ДОМАЌИН', cls: 'hb-super' }
      return null
    },
    goTo(page) {
      if (page < 1 || page > this.totalPages) return
      this.currentPage = page
      window.scrollTo({ top: 0, behavior: 'smooth' })
    },
    async fetchData() {
      const res = await fetch('http://localhost:3000/api/adventures')
      const data = await res.json()
      this.adventures = data.adventures || []
      this.isLoading = !!data.isLoading
    },
    isFav(id) {
      return favorites.isFavorite('adventure', id)
    },
    ratingFor(id) {
      this.ratingsState.version
      return ratings.get('adventure', id)
    },
    async toggleFav(adv) {
      if (!authState.isLoggedIn) {
        this.$router.push(`/login?redirect=${encodeURIComponent(this.$route.fullPath)}&reason=favorite`)
        return
      }
      try {
        await favorites.toggle('adventure', adv.id, {
          title: adv.title,
          image: adv.image,
          location: adv.location,
          price: adv.price
        })
      } catch (e) { /* ignore */ }
    },

    // ── Admin: едит ──
    openEdit(adv) {
      this.editingId = adv.id
      this.editForm = {
        title: adv.title || '',
        location: adv.location || '',
        price: adv.price || '',
        image: adv.image || '',
        description: adv.description || ''
      }
      this.editing = true
    },
    async saveEdit() {
      this.saving = true
      try {
        const res = await fetch(`http://localhost:3000/api/adventure/${this.editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', ...auth.authHeader() },
          body: JSON.stringify(this.editForm)
        })
        const data = await res.json()
        if (data.success) {
          this.editing = false
          await this.fetchData()  // освежи листа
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
    async confirmDelete(adv) {
      if (!confirm(`Дали си сигурен дека сакаш да ја избришеш авантурата „${adv.title}"?`)) return
      try {
        const res = await fetch(`http://localhost:3000/api/adventure/${adv.id}`, {
          method: 'DELETE',
          headers: { ...auth.authHeader() }
        })
        const data = await res.json()
        if (data.success) {
          await this.fetchData()  // освежи листа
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
    // Polling додека backend ги вчитува остатокот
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
.adventures-page { min-height: 100vh; background: var(--c-bg); }

/* Банер */
.banner {
  position: relative;
  width: 100%;
  background: linear-gradient(135deg,
    var(--c-primary) 0%,
    var(--c-primary-light) 60%,
    var(--c-accent) 100%);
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
  letter-spacing: 0.5px;
  text-shadow: 0 2px 12px rgba(0,0,0,0.25);
  line-height: 1.1;
}
.banner-slogan {
  color: rgba(255,255,255,0.95);
  font-size: 1.15rem;
  margin: 0;
  font-style: italic;
  text-shadow: 0 1px 8px rgba(0,0,0,0.2);
}

/* Search */
.search-section {
  max-width: 800px;
  margin: 0 auto;
  padding: 0 10% 2rem;
  width: 100%;
  box-sizing: border-box;
}
.search-box {
  position: relative;
  margin-bottom: 0.8rem;
}
.search-icon {
  position: absolute;
  left: 1.2rem;
  top: 50%;
  transform: translateY(-50%);
  font-size: 1.2rem;
}
.search-input {
  width: 100%;
  padding: 1rem 1.2rem 1rem 3rem;
  border: 1.5px solid var(--c-border);
  border-radius: 30px;
  font-size: 1rem;
  background: white;
  color: var(--c-text);
  outline: none;
  transition: border-color 0.2s, box-shadow 0.2s;
  box-sizing: border-box;
  box-shadow: var(--shadow-sm);
}
.search-input:focus {
  border-color: var(--c-primary);
  box-shadow: 0 0 0 3px rgba(44,95,124,0.15);
}
.results-count {
  text-align: center;
  color: var(--c-text-light);
  font-size: 0.85rem;
  margin: 0.7rem 0 0;
  font-style: italic;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
}
.results-count strong {
  color: var(--c-primary);
  font-style: normal;
  font-weight: 700;
}
.results-count .dot {
  color: var(--c-accent);
  font-size: 0.6rem;
  animation: pulse 2s ease-in-out infinite;
}
.loading-more {
  color: var(--c-gold);
  font-weight: 600;
  margin-left: 0.6rem;
  font-style: normal;
  font-size: 0.85rem;
}
@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.4; }
}

/* Cards grid */
.content {
  padding: 0 10% 3rem;
  width: 100%;
  box-sizing: border-box;
}
.grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1.5rem;
}

/* Wrapper за admin контролите да се позиционираат врз картичката */
.card-wrap {
  position: relative;
  height: 100%;
}

.adv-card {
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
.adv-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-lg);
  border-color: var(--c-primary-light);
}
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
  box-shadow: 0 2px 8px rgba(13,148,136,0.4);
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
.adv-img {
  width: 100%;
  height: 280px;
  object-fit: cover;
  transition: transform 0.4s ease;
}
.adv-card:hover .adv-img {
  transform: scale(1.04);
}
.adv-card {
  /* за zoom-от да не излегува */
  overflow: hidden;
}
.adv-body {
  padding: 1.3rem 1.2rem 1.1rem;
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
.hb-super {
  background: linear-gradient(135deg, var(--c-accent), var(--c-accent-dark));
}

.adv-location {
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
.adv-card:hover .adv-location {
  background: linear-gradient(135deg, rgba(13,148,136,0.15), rgba(44,95,124,0.1));
  border-color: var(--c-accent);
}
.adv-location .loc-icon {
  font-size: 0.95rem;
  color: var(--c-accent);
  line-height: 1;
}
.adv-location .loc-text {
  text-transform: uppercase;
  font-size: 0.74rem;
  letter-spacing: 0.6px;
}
.adv-title {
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

.adv-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 0.7rem;
  border-top: 1px solid var(--c-border);
  margin-top: auto;
}
.adv-price {
  color: var(--c-accent);
  font-weight: 700;
  font-size: 0.95rem;
}
.adv-price.na {
  color: var(--c-text-light);
  font-style: italic;
  font-weight: 500;
  font-size: 0.85rem;
}
.btn-explore {
  background: var(--c-primary);
  color: white;
  padding: 0.4rem 1rem;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: 600;
}
.adv-card:hover .btn-explore { background: var(--c-primary-dark); }

.loading, .no-results {
  text-align: center;
  padding: 4rem 1rem;
  color: var(--c-text-muted);
  font-size: 1.1rem;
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

@media (max-width: 1100px) {
  .banner, .search-section, .content { padding-left: 4%; padding-right: 4%; }
  .grid { grid-template-columns: repeat(2, 1fr); }
}
@media (max-width: 700px) {
  .banner, .search-section, .content { padding-left: 1rem; padding-right: 1rem; }
  .grid { grid-template-columns: 1fr; }
  .banner-title { font-size: 2rem; }
}
</style>

<style>
/* ── Edit модал (глобален за Teleport) ── */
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
.edit-header {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding-bottom: 1.2rem;
  margin-bottom: 1.2rem;
  border-bottom: 2px solid #f0b542;
}
.edit-icon {
  font-size: 2.2rem;
  width: 56px; height: 56px;
  background: linear-gradient(135deg, #fff8e1, #ffeaa7);
  border-radius: 14px;
  display: flex; align-items: center; justify-content: center;
}
.edit-header h2 {
  margin: 0;
  color: #2c5f7c;
  font-family: 'Georgia', serif;
  font-size: 1.4rem;
}
.edit-header p {
  margin: 0.2rem 0 0;
  font-size: 0.85rem;
  color: #5a6b7a;
  font-style: italic;
}
.ef-group { margin-bottom: 1rem; }
.ef-group label {
  display: block;
  font-size: 0.82rem;
  font-weight: 700;
  color: #2c5f7c;
  margin-bottom: 0.4rem;
  letter-spacing: 0.3px;
}
.ef-group .req { color: #c45a5a; }
.ef-group input,
.ef-group textarea {
  width: 100%;
  padding: 0.7rem 0.9rem;
  border: 1.5px solid #dde3eb;
  border-radius: 8px;
  font-size: 0.95rem;
  font-family: inherit;
  background: #f7fafc;
  outline: none;
  box-sizing: border-box;
  resize: vertical;
}
.ef-group input:focus,
.ef-group textarea:focus {
  border-color: #0d9488;
  background: white;
  box-shadow: 0 0 0 3px rgba(13,148,136,0.12);
}
.ef-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.8rem;
}
.ef-actions {
  display: flex; gap: 0.6rem;
  justify-content: flex-end;
  padding-top: 1rem;
  border-top: 1px solid #dde3eb;
  margin-top: 1rem;
}
.ef-cancel,
.ef-save {
  padding: 0.7rem 1.4rem;
  border-radius: 8px;
  font-weight: 700;
  cursor: pointer;
  border: none;
  font-family: inherit;
  font-size: 0.92rem;
}
.ef-cancel { background: #edf2f7; color: #5a6b7a; }
.ef-cancel:hover { background: #dde3eb; }
.ef-save {
  background: linear-gradient(135deg, #0d9488, #0f766e);
  color: white;
  box-shadow: 0 4px 14px rgba(13,148,136,0.3);
}
.ef-save:hover { transform: translateY(-1px); box-shadow: 0 6px 18px rgba(13,148,136,0.4); }
.ef-save:disabled { opacity: 0.6; cursor: not-allowed; }

@media (max-width: 500px) {
  .ef-row { grid-template-columns: 1fr; }
}
</style>
