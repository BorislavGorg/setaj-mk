<template>
  <div class="detail-page">

    <!-- Lightbox -->
    <Teleport to="body">
      <div v-if="lightboxImg !== null && item" class="lb-overlay" @click="lightboxImg = null">
        <button class="lb-close" @click.stop="lightboxImg = null">&times;</button>
        <button class="lb-prev" @click.stop="prevImage">&#8249;</button>
        <img class="lb-img" :src="item.images[lightboxImg]" alt="Слика" @click.stop />
        <button class="lb-next" @click.stop="nextImage">&#8250;</button>
        <div class="lb-counter">{{ lightboxImg + 1 }} / {{ item.images.length }}</div>
      </div>
    </Teleport>

    <div v-if="!item" class="loading">Се вчитува...</div>

    <div v-else>
      <!-- Title block ГОРЕ пред галеријата -->
      <div class="title-block">
        <div class="tb-meta">
          <span v-if="hostBadge" class="host-badge" :class="hostBadge.cls">
            ⭐ {{ hostBadge.text }}
          </span>
          <span class="tb-loc" v-if="item.location">📍 {{ $tdyn(item.location) }}</span>
        </div>
        <div class="tb-row">
          <h1 class="tb-title">{{ $tdyn(item.title) }}</h1>
          <div class="tb-actions">
            <button
              class="fav-btn-lg"
              :class="{ active: isFav }"
              @click="toggleFav"
              :title="isFav ? 'Отстрани од омилени' : 'Додај во омилени'"
            >
              <span class="fb-heart">{{ isFav ? '♥' : '♡' }}</span>
              <span class="fb-text">{{ isFav ? 'Во омилени' : 'Додај во омилени' }}</span>
            </button>
            <div v-if="canEdit" class="owner-controls">
              <button @click="openEdit" class="oc-btn edit">✏️ Уреди</button>
              <button @click="confirmDelete" class="oc-btn delete">🗑️ Избриши</button>
            </div>
          </div>
        </div>
      </div>

      <!-- Галерија Airbnb 1+4 (под насловот) -->
      <div class="gallery-airbnb" v-if="item.images && item.images.length">
        <div class="g-main" @click="openImage(0)">
          <img :src="item.images[0]" :alt="item.title" />
          <div class="g-overlay"><span>🔍</span></div>
        </div>
        <div class="g-side" v-if="item.images.length > 1">
          <div
            v-for="(img, i) in item.images.slice(1, 5)"
            :key="i"
            class="g-thumb"
            @click="openImage(i + 1)"
          >
            <img :src="img" :alt="item.title + ' ' + (i+2)" />
            <div class="g-overlay"><span>🔍</span></div>
            <button v-if="i === 3 && item.images.length > 5" class="g-more-btn" @click.stop="openImage(i + 1)">
              +{{ item.images.length - 5 }} слики
            </button>
          </div>
        </div>
      </div>

      <!-- Содржина -->
      <div class="detail-container">
        <div class="detail-left">
          <div class="included-grid" v-if="item.included?.length || item.notIncluded?.length">
            <div class="included-col" v-if="item.included?.length">
              <h3>✅ Понуда:</h3>
              <ul>
                <li v-for="(it, i) in item.included" :key="i">{{ it }}</li>
              </ul>
            </div>
            <div class="included-col not" v-if="item.notIncluded?.length">
              <h3>❌ Не нудиме:</h3>
              <ul>
                <li v-for="(it, i) in item.notIncluded" :key="i">{{ it }}</li>
              </ul>
            </div>
          </div>

          <div class="divider" v-if="item.included?.length"></div>

          <!-- Опис со magazine стил -->
          <div class="description-block" v-if="item.fullDescription?.length || item.description">
            <div class="story-header">
              <span class="story-icon">📝</span>
              <div>
                <h2 class="story-title">За рестораниот</h2>
                <p class="story-subtitle">Запознајте го пред да дојдете</p>
              </div>
            </div>

            <div v-if="item.fullDescription && item.fullDescription.length" class="story-body">
              <p v-for="(para, i) in item.fullDescription" :key="i" :class="{ lead: i === 0 }">
                {{ $tdyn(para) }}
              </p>
            </div>
            <p v-else class="story-body lead">{{ $tdyn(item.description) }}</p>

            <!-- Контакт телефони — pull-out box (под описот) -->
            <div v-if="item.phones && item.phones.length" class="phones-callout">
              <div class="phones-callout-icon">📞</div>
              <div class="phones-callout-body">
                <div class="phones-callout-label">За резервации</div>
                <div class="phones-list">
                  <a v-for="(p, i) in item.phones" :key="i" :href="`tel:${p.replace(/\s/g, '')}`" class="phone-link">{{ p }}</a>
                </div>
              </div>
            </div>
          </div>

          <div class="divider" v-if="item.fullDescription?.length || item.description"></div>

          <div v-if="item.sections && item.sections.length">
            <div v-for="(sec, i) in item.sections" :key="i" class="extra-section">
              <h3 class="sec-heading">{{ sec.heading }}</h3>
              <ul class="sec-list">
                <li v-for="(it, j) in sec.items" :key="j">{{ it }}</li>
              </ul>
            </div>
          </div>
        </div>

        <!-- Premium Контакт картичка -->
        <!-- ── Десна колона: форма за резервација + info ── -->
        <div class="right-col">

          <!-- 📅 РЕЗЕРВАЦИСКА ФОРМА (горе) -->
          <div class="reserve-card">
            <div class="rc-header">
              <span class="rc-icon">📅</span>
              <div>
                <h3>Резервирај маса</h3>
                <p>Пополни ги деталите подолу</p>
              </div>
            </div>

            <!-- Login gate -->
            <div v-if="!authState.isLoggedIn" class="login-gate">
              <div class="lg-icon">🔒</div>
              <h4>Најави се за резервација</h4>
              <p>За да направиш резервација во ресторан, потребна е најава или регистрација.</p>
              <div class="lg-actions">
                <RouterLink :to="`/login?redirect=${encodeURIComponent($route.fullPath)}`" class="lg-btn primary">
                  🔓 Најави се
                </RouterLink>
                <RouterLink to="/register" class="lg-btn secondary">
                  ✨ Регистрирај се
                </RouterLink>
              </div>
            </div>

            <!-- Success state -->
            <div v-else-if="reservationSent" class="reserve-success">
              <div class="rs-icon">🎉</div>
              <h4>Барањето е испратено!</h4>
              <p>Ресторанот ќе те контактира во рок од 24 часа за финална потврда.</p>
              <button @click="resetReservation" class="rs-btn">↺ Нова резервација</button>
            </div>

            <!-- Reservation form -->
            <form v-else @submit.prevent="submitReservation" class="reserve-form">
              <div class="rf-group">
                <label>📅 Датум <span class="req">*</span></label>
                <DateCalendar
                  mode="single"
                  :model-value="form.date"
                  @update:model-value="form.date = $event"
                />
              </div>
              <div class="rf-row">
                <div class="rf-group">
                  <label>🕐 Време <span class="req">*</span></label>
                  <input v-model="form.time" type="time" required />
                </div>
                <div class="rf-group">
                  <label>👥 Гости <span class="req">*</span></label>
                  <input v-model.number="form.adults" type="number" min="1" max="50" required />
                </div>
              </div>
              <div class="rf-group">
                <label>👤 Име и презиме <span class="req">*</span></label>
                <input v-model="form.name" type="text" required placeholder="Стефан Стефковски" />
              </div>
              <div class="rf-group">
                <label>📧 E-mail <span class="req">*</span></label>
                <input v-model="form.email" type="email" required placeholder="vas@email.com" />
              </div>
              <div class="rf-group">
                <label>📞 Телефон <span class="req">*</span></label>
                <input v-model="form.phone" type="tel" required placeholder="+389 70 000 000" />
              </div>
              <div class="rf-group">
                <label>💬 Дополнителни барања</label>
                <textarea v-model="form.message" rows="3" placeholder="Пр. рожденден, алергии, специјална маса..."></textarea>
              </div>
              <button type="submit" class="rf-submit" :disabled="submitting">
                {{ submitting ? '⏳ Се испраќа...' : '🍽️ Испрати резервација' }}
              </button>
            </form>
          </div>

          <!-- ℹ️ Info картичка (под формата) -->
          <div class="info-card">
            <div class="ic-top">
              <div class="ic-badge">🍽️ РЕСТОРАН</div>
              <h3 class="ic-name">{{ $tdyn(item.title) }}</h3>
              <div class="ic-loc" v-if="item.location">📍 {{ $tdyn(item.location) }}</div>
            </div>

            <div class="ic-features">
              <div class="ic-feature">
                <span class="ic-feat-icon">⚡</span>
                <div>
                  <div class="ic-feat-title">Брз одговор</div>
                  <div class="ic-feat-sub">Во рок од 24 часа</div>
                </div>
              </div>
              <div class="ic-feature">
                <span class="ic-feat-icon">✅</span>
                <div>
                  <div class="ic-feat-title">Бесплатно барање</div>
                  <div class="ic-feat-sub">Без скриени трошоци</div>
                </div>
              </div>
              <div class="ic-feature">
                <span class="ic-feat-icon">🤝</span>
                <div>
                  <div class="ic-feat-title">Директен контакт</div>
                  <div class="ic-feat-sub">Со домаќинот</div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>

      <!-- 📍 Мапа на локација -->
      <div class="map-section" v-if="mapCoords">
        <div class="map-header">
          <h2>📍 Локација</h2>
          <p v-if="!item.lat || !item.lng" class="map-approx-note">
            * Приближна локација базирана на градот „{{ item.location }}"
          </p>
        </div>
        <div id="gastro-map"></div>
      </div>

      <!-- Сподели -->
      <div class="share-wrapper">
        <ShareButtons :title="item.title" />
      </div>

      <!-- Коментари -->
      <ReviewBox
        :item-id="$route.params.id"
        type="gastronomy"
        title="Остави Коментар"
        subtitle="Доколку сте посетиле овој ресторан"
      />

      <div class="back-link">
        <router-link to="/gastronomy">← Назад кон ресторани</router-link>
      </div>
    </div>

    <!-- 🎉 Success popup за успешна резервација -->
    <SuccessToast
      :show="showSuccessToast"
      icon="🍽️"
      title="Резервацијата е успешна!"
      :message="`Барањето за маса во „${item?.title || 'ресторанот'}“ е испратено. Ќе добиеш одговор по e-mail во рок од 24 часа.`"
      ok-text="Одлично!"
      @close="showSuccessToast = false"
    />

    <!-- ✏️ Edit модал за ресторан (admin) -->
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
              <button type="submit" class="ef-save" :disabled="savingEdit">
                {{ savingEdit ? 'Се зачувува...' : '✅ Зачувај' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script>
import ReviewBox from '../components/ReviewBox.vue'
import ShareButtons from '../components/ShareButtons.vue'
import DateCalendar from '../components/DateCalendar.vue'
import SuccessToast from '../components/SuccessToast.vue'
import { authState, auth } from '../stores/auth'
import { favorites, favState } from '../stores/favorites'
import { recentlyViewed } from '../stores/recentlyViewed'
import { coordsFor } from '../utils/geo'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import markerIcon from 'leaflet/dist/images/marker-icon.png'
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png'
import markerShadow from 'leaflet/dist/images/marker-shadow.png'
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
})

export default {
  name: 'GastronomyDetailView',
  components: { ReviewBox, ShareButtons, DateCalendar, SuccessToast },
  data() {
    return {
      authState,
      favState,
      item: null,
      lightboxImg: null,
      // Inline reservation
      reservationSent: false,
      submitting: false,
      showSuccessToast: false,
      // ✏️ Edit модал
      editing: false,
      savingEdit: false,
      editForm: { title: '', location: '', phone: '', image: '', description: '' },
      form: {
        date: '',
        time: '19:00',
        name: '',
        email: '',
        phone: '',
        adults: 2,
        children: 0,
        message: ''
      }
    }
  },
  computed: {
    canEdit() {
      if (!this.authState.isLoggedIn || !this.item) return false
      if (this.authState.isAdmin) return true
      return this.item.userId === this.authState.user?.id
    },
    isFav() {
      if (!this.item) return false
      const id = this.item.id || this.$route.params.id
      return favorites.isFavorite('gastronomy', id)
    },

    // 📍 Координати за мапа — реални (lat/lng) ИЛИ од geocoder според градот
    //   jitter: false → пинот е точно во центарот на градот, не „расфрлен"
    mapCoords() {
      if (!this.item) return null
      if (typeof this.item.lat === 'number' && typeof this.item.lng === 'number') {
        return [this.item.lat, this.item.lng]
      }
      return coordsFor({
        id: this.item.id || this.$route.params.id,
        location: this.item.location
      }, { jitter: false })
    },
    hostBadge() {
      const b = (this.item?.badge || '').toUpperCase()
      if (b.includes('БРЗ')) return { text: 'СУПЕР БРЗ ДОМАЌИН', cls: 'hb-fast' }
      if (b.includes('ДОМАЌИН')) return { text: 'СУПЕР ДОМАЌИН', cls: 'hb-super' }
      return null
    },
    today() {
      return new Date().toISOString().split('T')[0]
    }
  },
  methods: {
    async toggleFav() {
      if (!authState.isLoggedIn) {
        this.$router.push(`/login?redirect=${encodeURIComponent(this.$route.fullPath)}&reason=favorite`)
        return
      }
      if (!this.item) return
      const gastroId = this.item.id || this.$route.params.id
      try {
        await favorites.toggle('gastronomy', gastroId, {
          title: this.item.title,
          image: (this.item.images && this.item.images[0]) || this.item.image,
          location: this.item.location
        })
      } catch (e) {
        console.error('[favorites.toggle gastronomy]', e)
        alert('Грешка при зачувување: ' + e.message)
      }
    },
    openEdit() {
      // Иницијализирај форма со постоечки вредности
      this.editForm = {
        title: this.item.title || '',
        location: this.item.location || '',
        phone: this.item.phone || '',
        image: (this.item.images && this.item.images[0]) || this.item.image || '',
        description: this.item.description || ''
      }
      this.editing = true
    },
    async saveEdit() {
      this.savingEdit = true
      try {
        const res = await fetch(`http://localhost:3000/api/gastronomy/${this.$route.params.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', ...auth.authHeader() },
          body: JSON.stringify(this.editForm)
        })
        const data = await res.json()
        if (data.success) {
          Object.assign(this.item, this.editForm)
          if (this.item.images && this.editForm.image) {
            this.item.images[0] = this.editForm.image
          }
          this.editing = false
        } else {
          alert('Грешка: ' + (data.error || 'Непозната'))
        }
      } catch (e) {
        alert('Грешка: ' + e.message)
      } finally {
        this.savingEdit = false
      }
    },
    async confirmDelete() {
      if (!confirm(`Дали си сигурен дека сакаш да го избришеш „${this.item.title}"?`)) return
      try {
        const res = await fetch(`http://localhost:3000/api/gastronomy/${this.$route.params.id}`, {
          method: 'DELETE', headers: { ...auth.authHeader() }
        })
        const data = await res.json()
        if (data.success) {
          alert('✅ Избришано!')
          this.$router.push('/gastronomy')
        } else { alert('Грешка: ' + (data.error || 'Непозната')) }
      } catch (e) { alert('Грешка: ' + e.message) }
    },
    openImage(i) { this.lightboxImg = i },
    prevImage() {
      const max = this.item.images.length
      this.lightboxImg = (this.lightboxImg - 1 + max) % max
    },
    nextImage() {
      const max = this.item.images.length
      this.lightboxImg = (this.lightboxImg + 1) % max
    },
    async submitReservation() {
      if (!this.form.date) {
        alert('Те молам избери датум на календарот')
        return
      }
      this.submitting = true
      try {
        await fetch('http://localhost:3000/api/booking', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...this.form,
            type: 'gastronomy',
            restaurant: this.item.title,
            restaurantId: this.$route.params.id
          })
        })
        this.reservationSent = true
        this.showSuccessToast = true  // 🎉 покажи popup
      } catch (err) {
        alert('Грешка при испраќање. Обидете се повторно.')
      } finally {
        this.submitting = false
      }
    },

    resetReservation() {
      this.reservationSent = false
      this.form = { date: '', time: '19:00', name: '', email: '', phone: '', adults: 2, children: 0, message: '' }
    },

    // 📍 Иницијализирај Leaflet мапа со auto-resize handling
    initDetailMap() {
      const coords = this.mapCoords
      if (!coords) return

      this.$nextTick(() => {
        const el = document.getElementById('gastro-map')
        if (!el || this._mapInstance) return  // спречи double init

        const isApprox = !this.item?.lat || !this.item?.lng
        const zoom = isApprox ? 12 : 15

        const map = L.map(el, {
          zoomControl: true,
          scrollWheelZoom: true
        }).setView(coords, zoom)

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '© OpenStreetMap contributors',
          maxZoom: 18
        }).addTo(map)

        const popupHtml = `
          <div style="font-family:'Segoe UI',sans-serif;text-align:center;min-width:160px;">
            <div style="font-size:1.5rem;margin-bottom:4px;">🍽️</div>
            <b style="color:#0f766e;">${this.item.title}</b>
            ${this.item.location ? `<div style="font-size:0.85rem;color:#5a6b7a;margin-top:4px;">📍 ${this.item.location}</div>` : ''}
            ${isApprox ? '<div style="font-size:0.72rem;color:#999;margin-top:6px;font-style:italic;">Приближна локација</div>' : ''}
          </div>
        `
        L.marker(coords).addTo(map).bindPopup(popupHtml).openPopup()

        if (isApprox) {
          L.circle(coords, {
            color: '#0d9488',
            fillColor: '#0d9488',
            fillOpacity: 0.12,
            radius: 1500
          }).addTo(map)
        }

        // 🔧 КЛУЧНО: invalidateSize по секое промена на container-от
        // Leaflet кешира dimensions при init — ако container добие нова големина
        // (од scroll, lazy load на images, sidebar collapse...) пинот „плови"
        const refresh = () => map.invalidateSize()

        // Иницијални refresh-ови — мапата треба време да „надува"
        setTimeout(refresh, 100)
        setTimeout(refresh, 300)
        setTimeout(refresh, 800)

        // ResizeObserver — повикaj refresh кога container менува големина
        if ('ResizeObserver' in window) {
          this._resizeObs = new ResizeObserver(() => refresh())
          this._resizeObs.observe(el)
        }
        // Window resize
        this._winResize = () => refresh()
        window.addEventListener('resize', this._winResize)

        this._mapInstance = map
      })
    }
  },

  beforeUnmount() {
    if (this._resizeObs) { this._resizeObs.disconnect(); this._resizeObs = null }
    if (this._winResize) { window.removeEventListener('resize', this._winResize); this._winResize = null }
    if (this._mapInstance) { this._mapInstance.remove(); this._mapInstance = null }
  },
  async mounted() {
    const id = this.$route.params.id
    const res = await fetch(`http://localhost:3000/api/gastronomy/${id}`)
    const data = await res.json()
    this.item = data.gastronomy

    // 👀 Tracking: додај во „Неодамна гледани"
    if (this.item) {
      recentlyViewed.track('gastronomy', this.item.id, {
        title: this.item.title,
        image: (this.item.images && this.item.images[0]) || this.item.image,
        location: this.item.location
      })
    }

    // 📍 Мапа со real ИЛИ geocoded coords
    this.initDetailMap()
  }
}
</script>

<style scoped>
.detail-page { min-height: 100vh; background: var(--c-bg); }
.loading { text-align: center; padding: 4rem; color: var(--c-text-muted); }

/* Title block ГОРЕ */
.title-block {
  max-width: 1200px;
  margin: 1.5rem auto 0.5rem;
  padding: 0 2rem;
}
.tb-meta {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  flex-wrap: wrap;
  margin-bottom: 0.6rem;
}
.tb-loc {
  color: var(--c-accent);
  font-size: 0.88rem;
  font-weight: 600;
  background: var(--c-bg-soft);
  padding: 0.3rem 0.8rem;
  border-radius: 20px;
  border: 1px solid var(--c-border);
}
.tb-title {
  font-size: 1.8rem;
  margin: 0;
  color: var(--c-text);
  font-family: 'Segoe UI', system-ui, sans-serif;
  font-weight: 800;
  line-height: 1.2;
  letter-spacing: -0.3px;
  flex: 1;
  min-width: 0;
}
.tb-row {
  display: flex; justify-content: space-between;
  align-items: center; gap: 1rem; flex-wrap: nowrap;
}
.tb-actions {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  flex-shrink: 0;
  margin-left: auto;
}
@media (max-width: 600px) {
  .tb-row { flex-wrap: wrap; }
  .tb-actions { margin-left: 0; }
}
.fav-btn-lg {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.55rem 1rem;
  border-radius: 22px;
  background: white;
  border: 1.5px solid var(--c-border);
  color: var(--c-text);
  font-size: 0.9rem;
  font-weight: 700;
  cursor: pointer;
  font-family: inherit;
  transition: all 0.2s;
}
.fav-btn-lg .fb-heart {
  font-size: 1.2rem;
  line-height: 1;
  color: #c44;
}
.fav-btn-lg:hover {
  border-color: var(--c-accent);
  color: var(--c-accent-dark);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(13,148,136,0.2);
}
.fav-btn-lg.active {
  background: linear-gradient(135deg, var(--c-accent), var(--c-accent-dark));
  border-color: var(--c-accent);
  color: white;
}
.fav-btn-lg.active .fb-heart { color: white; }
.owner-controls { display: flex; gap: 0.5rem; flex-shrink: 0; }
.oc-btn {
  padding: 0.55rem 1rem; border-radius: 20px;
  font-size: 0.85rem; font-weight: 700;
  cursor: pointer; border: 1.5px solid;
  transition: all 0.2s; font-family: inherit;
}
.oc-btn.edit { background: white; color: var(--c-primary); border-color: var(--c-primary); }
.oc-btn.edit:hover { background: var(--c-primary); color: white; }
.oc-btn.delete { background: white; color: #c44; border-color: #c44; }
.oc-btn.delete:hover { background: #c44; color: white; }

/* Galерија Airbnb 1+4 */
.gallery-airbnb {
  display: grid;
  grid-template-columns: 1.2fr 1fr;
  gap: 8px;
  max-width: 1200px;
  margin: 1rem auto 0;
  padding: 0 2rem;
  height: 420px;
  box-sizing: content-box;
}
.g-main {
  position: relative; border-radius: 14px 0 0 14px;
  overflow: hidden; cursor: pointer; background: #111;
  min-height: 0; min-width: 0;
}
.g-main img {
  width: 100%; height: 100%; object-fit: cover;
  transition: transform 0.4s; display: block;
}
.g-main:hover img { transform: scale(1.04); }

.g-side {
  display: grid;
  grid-template-columns: 1fr 1fr;
  grid-template-rows: 1fr 1fr;
  gap: 8px;
  min-height: 0; min-width: 0;
}
.g-thumb {
  position: relative; overflow: hidden; cursor: pointer; background: #111;
  min-height: 0; min-width: 0;
}
.g-thumb:nth-child(2) { border-radius: 0 14px 0 0; }
.g-thumb:nth-child(4) { border-radius: 0 0 14px 0; }
.g-thumb img {
  width: 100%; height: 100%; object-fit: cover;
  transition: transform 0.4s; display: block;
}
.g-thumb:hover img { transform: scale(1.06); }

.g-overlay {
  position: absolute; inset: 0;
  background: rgba(0,0,0,0.3);
  display: flex; align-items: center; justify-content: center;
  font-size: 1.8rem; opacity: 0; transition: opacity 0.3s;
}
.g-main:hover .g-overlay,
.g-thumb:hover .g-overlay { opacity: 1; }

.g-more-btn {
  position: absolute; bottom: 12px; right: 12px;
  background: white; color: var(--c-text);
  border: 1.5px solid var(--c-text);
  border-radius: 8px;
  padding: 0.5rem 0.9rem;
  font-size: 0.85rem; font-weight: 700;
  cursor: pointer; z-index: 1;
}
.g-more-btn:hover { background: var(--c-text); color: white; }

@media (max-width: 900px) {
  .detail-title { font-size: 1.7rem; }
  .gallery-airbnb { grid-template-columns: 1fr; height: auto; }
  .g-main { border-radius: 14px; height: 280px; }
  .g-side { height: 280px; }
  .g-thumb:nth-child(2),
  .g-thumb:nth-child(4) { border-radius: 0; }
  .g-thumb { border-radius: 8px; }
}

.detail-container {
  display: grid;
  grid-template-columns: 1fr 380px;
  gap: 2.5rem;
  max-width: 1200px;
  margin: 2rem auto;
  padding: 0 2rem;
  align-items: start;
}
.detail-left {
  background: var(--c-card);
  border: 1px solid var(--c-border);
  border-radius: 16px;
  padding: 2rem 2.2rem;
  box-shadow: var(--shadow-sm);
}

.badges { margin-bottom: 1.2rem; }
.host-badge {
  display: inline-flex; align-items: center;
  gap: 0.4rem;
  padding: 0.55rem 1.2rem;
  border-radius: 25px;
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.7px;
  text-transform: uppercase;
  color: white;
  box-shadow: var(--shadow-sm);
}
.hb-fast { background: linear-gradient(135deg, var(--c-gold), #e0a020); color: #4a3500; }
.hb-super { background: linear-gradient(135deg, var(--c-accent), var(--c-accent-dark)); }

h1 {
  font-size: 2.2rem;
  margin: 0 0 0.6rem;
  color: var(--c-primary);
  font-family: 'Georgia', serif;
  font-weight: 700;
  line-height: 1.25;
}
.location {
  color: var(--c-accent);
  font-size: 1rem;
  margin-bottom: 1.2rem;
  font-weight: 600;
  display: inline-flex;
  gap: 0.3rem;
  padding: 0.35rem 0.9rem;
  background: var(--c-bg-soft);
  border-radius: 20px;
}
.divider { border: none; border-top: 1px solid var(--c-border); margin: 1.8rem 0; }

.included-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; }
.included-col h3 {
  font-size: 1.05rem; color: var(--c-primary);
  font-family: 'Georgia', serif; font-weight: 700;
  margin: 0 0 0.9rem; padding-bottom: 0.5rem;
  border-bottom: 2px solid var(--c-bg-soft);
}
.included-col ul { list-style: none; padding: 0; margin: 0; }
.included-col ul li {
  padding: 0.4rem 0 0.4rem 1.4rem;
  color: var(--c-text); font-size: 0.93rem;
  line-height: 1.5; position: relative;
}
.included-col ul li::before {
  content: '✓'; position: absolute; left: 0; top: 0.4rem;
  color: var(--c-accent); font-weight: 700;
}
.included-col.not ul li { color: var(--c-text-light); }
.included-col.not ul li::before { content: '✕'; color: #c45a5a; }

/* ── Magazine стил за опис ── */
.description-block { margin-bottom: 0; }

.story-header {
  display: flex;
  align-items: center;
  gap: 1.2rem;
  margin-bottom: 1.8rem;
  padding-bottom: 1.2rem;
  border-bottom: 1px solid var(--c-border);
  position: relative;
}
.story-header::after {
  content: '';
  position: absolute;
  bottom: -2px;
  left: 0;
  width: 80px;
  height: 3px;
  background: var(--c-accent);
  border-radius: 3px;
}
.story-icon {
  font-size: 1.6rem;
  width: 52px; height: 52px;
  display: flex; align-items: center; justify-content: center;
  background: linear-gradient(135deg, var(--c-primary), var(--c-primary-dark));
  border-radius: 14px;
  flex-shrink: 0;
  box-shadow: 0 4px 12px rgba(44,95,124,0.25);
}
.story-title {
  font-size: 1.85rem;
  color: var(--c-text);
  font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
  font-weight: 800;
  margin: 0 0 0.25rem;
  line-height: 1.15;
  letter-spacing: -0.5px;
}
.story-subtitle {
  font-size: 0.92rem;
  color: var(--c-text-muted);
  margin: 0;
  font-weight: 500;
  letter-spacing: 0.2px;
}

/* Phones callout — премиум (под описот) */
.phones-callout {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin: 1.8rem 0 0;
  padding: 1.1rem 1.3rem;
  background: linear-gradient(135deg, var(--c-primary), var(--c-primary-dark));
  border-radius: 14px;
  color: white;
  box-shadow: var(--shadow-md);
  position: relative;
  overflow: hidden;
}
.phones-callout::before {
  content: '';
  position: absolute;
  top: -30%;
  right: -10%;
  width: 200px;
  height: 200px;
  background: radial-gradient(circle, rgba(255,255,255,0.12), transparent 70%);
  pointer-events: none;
}
.phones-callout-icon {
  font-size: 2rem;
  width: 56px; height: 56px;
  background: rgba(255,255,255,0.2);
  border: 2px solid rgba(255,255,255,0.35);
  border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
  z-index: 1;
}
.phones-callout-body { flex: 1; min-width: 0; z-index: 1; }
.phones-callout-label {
  font-size: 0.78rem;
  text-transform: uppercase;
  letter-spacing: 1.5px;
  opacity: 0.9;
  margin-bottom: 0.4rem;
  font-weight: 600;
}
.phones-list {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}
.phone-link {
  background: rgba(255,255,255,0.2);
  border: 1.5px solid rgba(255,255,255,0.35);
  color: white;
  padding: 0.45rem 1rem;
  border-radius: 22px;
  font-weight: 700;
  font-size: 0.92rem;
  text-decoration: none;
  transition: all 0.2s;
  font-family: 'Segoe UI', system-ui, sans-serif;
}
.phone-link:hover {
  background: white;
  color: var(--c-primary);
  transform: translateY(-1px);
}

/* Story body */
.story-body p {
  color: var(--c-text);
  line-height: 1.85;
  font-size: 1rem;
  font-family: 'Segoe UI', system-ui, sans-serif;
  margin: 0 0 1.1rem;
}
.story-body p:last-child { margin-bottom: 0; }

/* Lead параграф (прв) */
.story-body p.lead {
  font-size: 1.1rem;
  line-height: 1.7;
  color: var(--c-text);
  font-weight: 500;
  font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
  position: relative;
  padding-left: 1.2rem;
  border-left: 4px solid var(--c-accent);
  margin-bottom: 1.5rem;
  background: var(--c-bg-soft);
  padding: 1rem 1rem 1rem 1.4rem;
  border-radius: 0 8px 8px 0;
}

.extra-section { margin-bottom: 1.8rem; }
.sec-heading {
  font-size: 1.15rem; font-weight: 700; color: var(--c-primary);
  font-family: 'Georgia', serif; margin: 0 0 0.8rem;
  padding-bottom: 0.5rem; border-bottom: 2px solid var(--c-bg-soft);
}
.sec-list { list-style: none; padding: 0; margin: 0; }
.sec-list li {
  color: var(--c-text); font-size: 0.94rem;
  padding: 0.4rem 0 0.4rem 1.4rem;
  line-height: 1.6; position: relative;
}
.sec-list li::before {
  content: '▸'; position: absolute; left: 0; top: 0.4rem;
  color: var(--c-accent); font-weight: 700;
}

/* ── Десна колона: форма за резервација + info ── */
.right-col {
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
}

/* 📅 Reservation card */
.reserve-card {
  background: var(--c-card);
  border: 1px solid var(--c-border);
  border-radius: 16px;
  overflow: hidden;
  box-shadow: var(--shadow-md);
}
.rc-header {
  display: flex;
  align-items: center;
  gap: 0.8rem;
  background: linear-gradient(135deg, var(--c-accent), var(--c-accent-dark));
  color: white;
  padding: 1rem 1.2rem;
}
.rc-icon {
  font-size: 1.8rem;
  width: 44px; height: 44px;
  background: rgba(255,255,255,0.2);
  border-radius: 12px;
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
}
.rc-header h3 {
  margin: 0;
  font-family: 'Georgia', serif;
  font-size: 1.15rem;
}
.rc-header p {
  margin: 0.15rem 0 0;
  font-size: 0.8rem;
  opacity: 0.92;
  font-style: italic;
}

/* Reservation form */
.reserve-form { padding: 1.2rem 1.2rem 1.3rem; }
.rf-group { margin-bottom: 0.95rem; }
.rf-group label {
  display: block;
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--c-primary);
  margin-bottom: 0.4rem;
  letter-spacing: 0.3px;
}
.rf-group .req { color: #c45a5a; }
.rf-group input,
.rf-group textarea {
  width: 100%;
  padding: 0.65rem 0.85rem;
  border: 1.5px solid var(--c-border);
  border-radius: 8px;
  font-size: 0.92rem;
  font-family: inherit;
  background: var(--c-bg);
  color: var(--c-text);
  outline: none;
  box-sizing: border-box;
  resize: vertical;
}
.rf-group input:focus,
.rf-group textarea:focus {
  border-color: var(--c-accent);
  background: white;
  box-shadow: 0 0 0 3px rgba(13,148,136,0.15);
}
.rf-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.7rem;
}
.rf-submit {
  width: 100%;
  background: linear-gradient(135deg, var(--c-accent), var(--c-accent-dark));
  color: white;
  border: none;
  padding: 0.9rem;
  border-radius: 10px;
  font-size: 0.98rem;
  font-weight: 800;
  cursor: pointer;
  font-family: inherit;
  box-shadow: 0 4px 14px rgba(13,148,136,0.4);
  transition: all 0.2s;
  margin-top: 0.3rem;
}
.rf-submit:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 6px 18px rgba(13,148,136,0.55);
}
.rf-submit:disabled { opacity: 0.6; cursor: not-allowed; }

/* 🔒 Login gate inside reservation card */
.login-gate {
  text-align: center;
  padding: 1.5rem 1.3rem;
}
.lg-icon { font-size: 2.5rem; margin-bottom: 0.6rem; }
.login-gate h4 {
  margin: 0 0 0.5rem;
  color: var(--c-primary);
  font-family: 'Georgia', serif;
  font-size: 1.1rem;
}
.login-gate p {
  font-size: 0.88rem;
  color: var(--c-text-muted);
  margin: 0 0 1.1rem;
  line-height: 1.5;
}
.lg-actions { display: flex; flex-direction: column; gap: 0.5rem; }
.lg-btn {
  display: block;
  padding: 0.7rem;
  border-radius: 10px;
  text-decoration: none;
  font-size: 0.9rem;
  font-weight: 700;
  transition: all 0.2s;
}
.lg-btn.primary {
  background: linear-gradient(135deg, var(--c-primary), var(--c-primary-dark));
  color: white;
}
.lg-btn.primary:hover { background: var(--c-accent-dark); }
.lg-btn.secondary {
  background: white;
  color: var(--c-primary);
  border: 1.5px solid var(--c-primary);
}
.lg-btn.secondary:hover { background: var(--c-bg-soft); }

/* ✅ Reservation success */
.reserve-success {
  text-align: center;
  padding: 1.8rem 1.3rem;
}
.rs-icon { font-size: 3.5rem; margin-bottom: 0.7rem; }
.reserve-success h4 {
  margin: 0 0 0.5rem;
  color: var(--c-accent-dark);
  font-family: 'Georgia', serif;
  font-size: 1.2rem;
}
.reserve-success p {
  font-size: 0.9rem;
  color: var(--c-text-muted);
  margin: 0 0 1.1rem;
  line-height: 1.5;
}
.rs-btn {
  background: var(--c-bg-soft);
  border: 1.5px solid var(--c-border);
  color: var(--c-text);
  padding: 0.6rem 1.2rem;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: 700;
  cursor: pointer;
  font-family: inherit;
  transition: all 0.2s;
}
.rs-btn:hover { background: var(--c-primary); color: white; border-color: var(--c-primary); }

/* ℹ️ Info card (под формата) */
.info-card {
  background: var(--c-card);
  border: 1px solid var(--c-border);
  border-radius: 16px;
  overflow: hidden;
  box-shadow: var(--shadow-sm);
}
.ic-top {
  background: linear-gradient(135deg, var(--c-primary), var(--c-primary-dark));
  color: white;
  padding: 1.3rem 1.4rem;
  text-align: center;
}
.ic-badge {
  display: inline-block;
  background: rgba(255,255,255,0.18);
  border: 1px solid rgba(255,255,255,0.3);
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 1.5px;
  padding: 0.3rem 0.9rem;
  border-radius: 20px;
  margin-bottom: 0.7rem;
}
.ic-name {
  font-size: 1.05rem;
  font-family: 'Georgia', serif;
  font-weight: 700;
  margin: 0 0 0.35rem;
  line-height: 1.3;
}
.ic-loc { font-size: 0.82rem; opacity: 0.92; }
.ic-features {
  padding: 1.1rem 1.3rem;
  display: flex; flex-direction: column; gap: 0.8rem;
}
.ic-feature { display: flex; align-items: center; gap: 0.7rem; }
.ic-feat-icon {
  font-size: 1.2rem;
  width: 36px; height: 36px;
  background: var(--c-bg-soft);
  border: 1px solid var(--c-border);
  border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
}
.ic-feat-title { font-size: 0.86rem; font-weight: 700; color: var(--c-text); line-height: 1.2; }
.ic-feat-sub { font-size: 0.72rem; color: var(--c-text-muted); margin-top: 0.1rem; }

.map-section { max-width: 1200px; margin: 0 auto 2rem; padding: 0 2rem; }
.map-header {
  margin-bottom: 1rem;
}
.map-header h2 {
  font-size: 1.3rem;
  color: var(--c-accent);
  margin-bottom: 0.3rem;
  font-weight: 700;
}
.map-approx-note {
  font-size: 0.82rem;
  color: var(--c-text-muted);
  margin: 0;
  font-style: italic;
}
#gastro-map {
  height: 400px;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: var(--shadow-md);
  z-index: 0;
}

.share-wrapper { max-width: 1200px; margin: 0 auto; padding: 0 2rem; }
.back-link { max-width: 1200px; margin: 0 auto 2rem; padding: 0 2rem; }
.back-link a { color: var(--c-primary); text-decoration: none; font-weight: 600; }
.back-link a:hover { color: var(--c-accent); }

@media (max-width: 900px) {
  .detail-container { grid-template-columns: 1fr; }
  .gallery { grid-template-columns: repeat(2, 1fr); height: auto; }
  .gallery-item img { min-height: 220px; }
  .included-grid { grid-template-columns: 1fr; }
}
</style>

<style>
.lb-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.93); z-index: 99999; }
.lb-img {
  position: absolute; top: 50%; left: 50%;
  transform: translate(-50%, -50%);
  max-width: 80vw; max-height: 85vh;
  border-radius: 6px; object-fit: contain;
}
.lb-close {
  position: absolute; top: 18px; right: 24px;
  background: none; border: none; color: white;
  font-size: 2.8rem; cursor: pointer; line-height: 1;
  z-index: 100000;
}
.lb-prev, .lb-next {
  position: absolute; top: 50%;
  transform: translateY(-50%);
  background: rgba(255,255,255,0.15);
  border: none; color: white;
  font-size: 5rem; cursor: pointer;
  padding: 0.2rem 1rem; border-radius: 8px;
  z-index: 100000;
}
.lb-prev { left: 20px; } .lb-next { right: 20px; }
.lb-prev:hover, .lb-next:hover { background: rgba(255,255,255,0.3); }
.lb-counter {
  position: absolute; bottom: 22px; left: 50%;
  transform: translateX(-50%);
  color: white; background: rgba(0,0,0,0.55);
  padding: 5px 16px; border-radius: 20px;
  z-index: 100000;
}

@media (max-width: 600px) {
  .rf-row { grid-template-columns: 1fr; }
}

/* ── ✏️ Edit модал ── */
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
  max-height: 92vh;
  overflow-y: auto;
  box-shadow: 0 20px 60px rgba(0,0,0,0.45);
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
.ef-actions {
  display: flex; gap: 0.6rem;
  justify-content: flex-end;
  padding-top: 1rem;
  border-top: 1px solid #dde3eb;
  margin-top: 1rem;
}
.ef-cancel, .ef-save {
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
.ef-save:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 6px 18px rgba(13,148,136,0.4); }
.ef-save:disabled { opacity: 0.6; cursor: not-allowed; }
@media (max-width: 500px) { .ef-row { grid-template-columns: 1fr; } }
</style>
