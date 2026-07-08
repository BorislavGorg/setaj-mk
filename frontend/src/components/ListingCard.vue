<template>
  <div class="card-wrap">
    <RouterLink :to="`/listing/${listing.id}`" class="card">
      <span v-if="listing.isFeatured" class="badge badge-featured">⭐ {{ $lang.lang === 'en' ? 'Featured' : 'Препорачано' }}</span>

      <!-- Favorite heart -->
      <button
        class="fav-btn"
        :class="{ active: isFav }"
        @click.stop.prevent="toggleFav"
        :title="isFav ? 'Тргни од омилени' : 'Додај во омилени'"
      >{{ isFav ? '♥' : '♡' }}</button>

      <img :src="listing.image" :alt="listing.title" class="card-img" />
      <div class="card-body">
        <span v-if="hostBadge" class="host-badge" :class="hostBadge.cls">
          <span class="hb-icon">⭐</span>{{ $tdyn(hostBadge.text) }}
        </span>
        <h3>{{ $tdyn(listing.title) }}</h3>
        <p class="location" v-if="listing.location">
          <span class="loc-icon">🧭</span>
          <span class="loc-text">{{ $tdyn(listing.location) }}</span>
        </p>
        <!-- ⭐ Rating -->
        <div v-if="ratingInfo.count > 0" class="card-rating">
          <span class="cr-stars">
            <span v-for="n in 5" :key="n" class="cr-star" :class="{ filled: ratingInfo.avg >= n - 0.5 }">★</span>
          </span>
          <span class="cr-num">{{ ratingInfo.avg }}</span>
          <span class="cr-count">({{ ratingInfo.count }})</span>
        </div>
        <p class="desc">{{ shortDesc }}</p>
        <div class="card-footer">
          <span class="price" v-if="listing.price">{{ $tdyn(listing.price) }}</span>
          <span class="price price-na" v-else>{{ $lang.lang === 'en' ? 'Contact the host 💬' : 'Контактирај го домаќинот 💬' }}</span>
          <span class="btn-book">{{ $lang.lang === 'en' ? 'View' : 'Разгледај' }}</span>
        </div>
      </div>
    </RouterLink>

    <!-- Admin контроли (само за админ) -->
    <div v-if="authState.isAdmin" class="admin-controls">
      <button @click.stop.prevent="openEdit" class="adm-btn edit" title="Уреди">✏️</button>
      <button @click.stop.prevent="confirmDelete" class="adm-btn delete" title="Избриши">🗑️</button>
    </div>

    <!-- Edit модал -->
    <Teleport to="body">
      <div v-if="editing" class="edit-overlay" @click="editing = false">
        <div class="edit-card" @click.stop>
          <button class="edit-close" @click="editing = false">&times;</button>
          <h2>✏️ Уреди оглас</h2>
          <form @submit.prevent="saveEdit">
            <div class="ef-group">
              <label>Наслов</label>
              <input v-model="editForm.title" type="text" required />
            </div>
            <div class="ef-group">
              <label>Локација</label>
              <input v-model="editForm.location" type="text" />
            </div>
            <div class="ef-group">
              <label>Цена</label>
              <input v-model="editForm.price" type="text" placeholder="2.500 ден" />
            </div>
            <div class="ef-group">
              <label>URL на слика</label>
              <input v-model="editForm.image" type="text" />
            </div>
            <div class="ef-group">
              <label>Опис</label>
              <textarea v-model="editForm.description" rows="3"></textarea>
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
import { authState, auth } from '../stores/auth'
import { favorites, favState } from '../stores/favorites'
import { ratings, ratingsState } from '../stores/ratings'

export default {
  props: ['listing'],
  emits: ['updated', 'deleted'],
  data() {
    return {
      authState,
      favState,
      ratingsState,
      editing: false,
      saving: false,
      editForm: { title: '', location: '', price: '', image: '', description: '' }
    }
  },
  computed: {
    isFav() {
      return favorites.isFavorite('listing', this.listing.id)
    },
    // 🛡️ Безбеден опис — ако нема description не пука со .slice() на undefined
    shortDesc() {
      const d = this.listing.description
      if (!d) return ''
      const text = this.$tdyn ? this.$tdyn(d.slice(0, 100)) : d.slice(0, 100)
      return text + '...'
    },
    ratingInfo() {
      // Реактивно — се пресметува повторно кога ratingsState.version се менува
      this.ratingsState.version
      return ratings.get('listing', this.listing.id)
    },
    hostBadge() {
      const b = (this.listing.badge || '').toUpperCase()
      if (b.includes('БРЗ')) return { text: 'СУПЕР БРЗ ДОМАЌИН', cls: 'hb-fast' }
      if (b.includes('ДОМАЌИН')) return { text: 'СУПЕР ДОМАЌИН', cls: 'hb-super' }
      return null
    }
  },
  methods: {
    async toggleFav() {
      if (!this.authState.isLoggedIn) {
        // Не е најавен → префрли на login со return URL
        this.$router.push({
          path: '/login',
          query: { redirect: this.$route.fullPath, reason: 'favorite' }
        })
        return
      }
      try {
        await favorites.toggle('listing', this.listing.id, {
          title: this.listing.title,
          image: this.listing.image,
          location: this.listing.location,
          price: this.listing.price
        })
      } catch (e) {
        alert(e.message)
      }
    },
    openEdit() {
      this.editForm = {
        title: this.listing.title || '',
        location: this.listing.location || '',
        price: this.listing.price || '',
        image: this.listing.image || '',
        description: this.listing.description || ''
      }
      this.editing = true
    },
    async saveEdit() {
      this.saving = true
      try {
        const res = await fetch(`http://localhost:3000/api/listing/${this.listing.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', ...auth.authHeader() },
          body: JSON.stringify(this.editForm)
        })
        const data = await res.json()
        if (data.success) {
          this.editing = false
          this.$emit('updated')
        } else {
          alert('Грешка: ' + (data.error || 'Непозната'))
        }
      } catch (e) {
        alert('Грешка: ' + e.message)
      } finally {
        this.saving = false
      }
    },
    async confirmDelete() {
      if (!confirm(`Дали си сигурен дека сакаш да го избришеш „${this.listing.title}"?`)) return
      try {
        const res = await fetch(`http://localhost:3000/api/listing/${this.listing.id}`, {
          method: 'DELETE',
          headers: { ...auth.authHeader() }
        })
        const data = await res.json()
        if (data.success) {
          this.$emit('deleted')
        } else {
          alert('Грешка: ' + (data.error || 'Непозната'))
        }
      } catch (e) {
        alert('Грешка: ' + e.message)
      }
    }
  }
}
</script>

<style scoped>
.card {
  background: var(--c-card);
  border: 1px solid var(--c-border);
  border-radius: 12px;
  overflow: hidden;
  box-shadow: var(--shadow-sm);
  position: relative;
  transition: transform 0.2s, box-shadow 0.2s;
  display: flex;
  flex-direction: column;
  height: 100%;
  text-decoration: none;
  color: inherit;
  cursor: pointer;
}
.card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-lg);
  border-color: var(--c-primary-light);
}
/* Heart / favorite копче */
.fav-btn {
  position: absolute;
  top: 12px;
  right: 12px;
  z-index: 2;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: none;
  background: rgba(255,255,255,0.95);
  color: #888;
  font-size: 1.4rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 8px rgba(0,0,0,0.2);
  transition: all 0.2s;
  line-height: 1;
}
.fav-btn:hover {
  transform: scale(1.1);
  color: #e8744e;
}
.fav-btn.active {
  background: #e8744e;
  color: white;
  box-shadow: 0 4px 12px rgba(232,116,78,0.5);
}

.badge-featured {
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

/* Host badges (исто како на kajak.mk но во наши бои) */
.host-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.35rem 0.85rem;
  border-radius: 20px;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.5px;
  margin-bottom: 0.75rem;
  align-self: flex-start;
  text-transform: uppercase;
  color: white;
  box-shadow: var(--shadow-sm);
}
.hb-icon { font-size: 0.85rem; }

.hb-fast {
  background: linear-gradient(135deg, var(--c-gold), #e0a020);
  color: #4a3500;
  text-shadow: 0 1px 0 rgba(255,255,255,0.3);
}
.hb-super {
  background: linear-gradient(135deg, var(--c-accent), var(--c-accent-dark));
}
.card-img { width: 100%; height: 200px; object-fit: cover; flex-shrink: 0; }
.card-body { padding: 1.2rem 1.1rem 1rem; display: flex; flex-direction: column; flex: 1; }
.card-body h3 {
  font-size: 1.1rem;
  margin-bottom: 0.6rem;
  color: var(--c-primary);
  font-family: 'Segoe UI', system-ui, sans-serif;
  font-weight: 700;
  line-height: 1.35;
  letter-spacing: 0.2px;
}
.location {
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
  letter-spacing: 0.2px;
  width: fit-content;
  transition: all 0.2s;
}
.card:hover .location {
  background: linear-gradient(135deg, rgba(13,148,136,0.15), rgba(44,95,124,0.1));
  border-color: var(--c-accent);
}
.loc-icon {
  font-size: 0.95rem;
  color: var(--c-accent);
  line-height: 1;
}
.loc-text {
  font-family: 'Segoe UI', system-ui, sans-serif;
  text-transform: uppercase;
  font-size: 0.74rem;
  letter-spacing: 0.6px;
}
/* ⭐ Card rating */
.card-rating {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  margin-bottom: 0.6rem;
  font-size: 0.85rem;
}
.cr-stars { display: inline-flex; gap: 1px; }
.cr-star { color: #ddd; line-height: 1; }
.cr-star.filled { color: #f0b542; }
.cr-num {
  font-weight: 800;
  color: var(--c-text);
  margin-left: 0.2rem;
}
.cr-count {
  color: var(--c-text-muted);
  font-size: 0.78rem;
}

.desc {
  color: var(--c-text-muted);
  font-size: 0.86rem;
  margin-bottom: 1rem;
  flex: 1;
  line-height: 1.55;
  font-weight: 400;
}
.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: auto;
  padding-top: 0.7rem;
  border-top: 1px solid var(--c-border);
}
.price {
  font-weight: 700;
  color: var(--c-accent);
  font-size: 1rem;
  letter-spacing: 0.3px;
}
.price-na {
  color: var(--c-text-light);
  font-style: italic;
  font-weight: 500;
  font-size: 0.9rem;
}
.btn-book {
  background: var(--c-primary);
  color: white;
  padding: 0.45rem 1.1rem;
  border-radius: 20px;
  text-decoration: none;
  font-size: 0.88rem;
  font-weight: 600;
  transition: background 0.2s;
}
.card:hover .btn-book { background: var(--c-primary-dark); }

/* Admin контроли */
.card-wrap { position: relative; height: 100%; }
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
.adm-btn.edit {
  background: rgba(255,255,255,0.95);
  color: var(--c-primary);
}
.adm-btn.edit:hover { background: var(--c-primary); color: white; transform: scale(1.1); }
.adm-btn.delete {
  background: rgba(255,255,255,0.95);
  color: #c44;
}
.adm-btn.delete:hover { background: #c44; color: white; transform: scale(1.1); }
</style>

<style>
/* Edit модал — глобален за Teleport */
.edit-overlay {
  position: fixed; inset: 0;
  background: rgba(0,0,0,0.6);
  backdrop-filter: blur(4px);
  z-index: 99999;
  display: flex; align-items: center; justify-content: center;
  padding: 1rem;
}
.edit-card {
  background: white;
  border-radius: 16px;
  padding: 2rem;
  max-width: 500px;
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
}
.edit-close:hover { color: #333; }
.edit-card h2 {
  margin: 0 0 1.5rem;
  color: #2c5f7c;
  font-family: 'Georgia', serif;
}
.ef-group { margin-bottom: 1rem; }
.ef-group label {
  display: block;
  font-size: 0.85rem;
  font-weight: 700;
  color: #2c5f7c;
  margin-bottom: 0.4rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}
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
}
.ef-group input:focus,
.ef-group textarea:focus {
  border-color: #2c5f7c;
  background: white;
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
}
.ef-cancel { background: #edf2f7; color: #5a6b7a; }
.ef-cancel:hover { background: #dde3eb; }
.ef-save {
  background: linear-gradient(135deg, #0d9488, #0f766e);
  color: white;
}
.ef-save:hover { transform: translateY(-1px); box-shadow: 0 4px 14px rgba(13,148,136,0.4); }
.ef-save:disabled { opacity: 0.6; cursor: not-allowed; }
</style>