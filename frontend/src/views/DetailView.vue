<template>
  <div class="detail-page">

    <!-- Lightbox — рендерира директно во <body> со Teleport -->
    <Teleport to="body">
      <div v-if="lightboxImg !== null" class="lb-overlay" @click="lightboxImg = null">
        <button class="lb-close" @click.stop="lightboxImg = null">&times;</button>
        <button class="lb-prev" @click.stop="prevImage">&#8249;</button>
        <img class="lb-img" :src="listing.images[lightboxImg]" alt="Слика" @click.stop />
        <button class="lb-next" @click.stop="nextImage">&#8250;</button>
        <div class="lb-counter">{{ lightboxImg + 1 }} / {{ listing.images.length }}</div>
      </div>
    </Teleport>

    <div v-if="!listing" class="loading">Се вчитува...</div>

    <div v-else>

      <!-- Title block ГОРЕ -->
      <div class="title-block">
        <div class="tb-meta">
          <span v-if="hostBadge" class="host-badge" :class="hostBadge.cls">
            <span class="hb-icon">⭐</span>{{ $tdyn(hostBadge.text) }}
          </span>
          <span class="tb-loc" v-if="listing.location">📍 {{ $tdyn(listing.location) }}</span>
        </div>
        <div class="tb-row">
          <h1 class="tb-title">{{ $tdyn(listing.title) }}</h1>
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

      <!-- Галерија: 1 голема + 4 мали (Airbnb 1+4) -->
      <div class="gallery-airbnb" v-if="listing.images && listing.images.length">
        <div class="g-main" @click="openImage(0)">
          <img :src="listing.images[0]" :alt="listing.title" />
          <div class="g-overlay"><span>🔍</span></div>
        </div>
        <div class="g-side" v-if="listing.images.length > 1">
          <div
            v-for="(img, i) in listing.images.slice(1, 5)"
            :key="i"
            class="g-thumb"
            @click="openImage(i + 1)"
          >
            <img :src="img" :alt="listing.title + ' ' + (i+2)" />
            <div class="g-overlay"><span>🔍</span></div>
            <button
              v-if="i === 3 && listing.images.length > 5"
              class="g-more-btn"
              @click.stop="openImage(i + 1)"
            >+{{ listing.images.length - 5 }} слики</button>
          </div>
        </div>
      </div>


      <!-- Содржина -->
      <div class="detail-container">
        <div class="detail-left">

          <!-- Вклучено / Не е вклучено -->
          <div class="included-grid" v-if="cleanIncluded.length || (listing.notIncluded && listing.notIncluded.length)">
            <div class="included-col" v-if="cleanIncluded.length">
              <h3>{{ $t('detail.included') }}</h3>
              <ul>
                <li v-for="(item, i) in cleanIncluded" :key="i">{{ $tdyn(item) }}</li>
              </ul>
            </div>
            <div class="included-col not" v-if="listing.notIncluded && listing.notIncluded.length">
              <h3>{{ $t('detail.notIncluded') }}</h3>
              <ul>
                <li v-for="(item, i) in listing.notIncluded" :key="i">{{ $tdyn(item) }}</li>
              </ul>
            </div>
          </div>

          <div class="divider"></div>

          <!-- Опис magazine стил -->
          <div class="description-block" v-if="listing.description">
            <div class="story-header">
              <span class="story-icon">🏡</span>
              <div>
                <h2 class="story-title">{{ $t('detail.aboutListing') }}</h2>
                <p class="story-subtitle">{{ $lang.lang === 'en' ? 'Your second home in nature' : 'Ваш втор дом во природата' }}</p>
              </div>
            </div>
            <div class="story-body">
              <p class="lead">{{ $tdyn(listing.description) }}</p>
            </div>
          </div>

          <div class="divider" v-if="listing.description"></div>

          <!-- Amenities grid -->
          <div v-if="listing.amenities && listing.amenities.length" class="amenities-grid">
            <div v-for="(a, i) in listing.amenities" :key="i" class="amenity-item">
              <span class="amenity-icon">{{ amenityIcon(a) }}</span>
              <span class="amenity-text">{{ $tdyn(a) }}</span>
            </div>
          </div>

          <div class="divider" v-if="listing.amenities && listing.amenities.length"></div>

          <!-- Дополнителни секции: Локација, Капацитет, Опременост... -->
          <div v-if="listing.sections && listing.sections.length">
            <div v-for="(sec, i) in listing.sections" :key="i" class="extra-section">
              <h3 class="sec-heading">{{ $tdyn(sec.heading) }}</h3>
              <ul class="sec-list">
                <li v-for="(item, j) in sec.items" :key="j">{{ $tdyn(item) }}</li>
              </ul>
            </div>
          </div>

        </div>

        <!-- Booking картичка -->
        <div class="booking-card">
          <div class="price">{{ $tdyn(listing.price) }}</div>
          <p class="price-label">{{ $lang.lang === 'en' ? 'per night' : 'по ноќевање' }}</p>

          <!-- Auth gate за booking -->
          <div v-if="!authState.isLoggedIn" class="auth-gate">
            <div class="ag-icon">🔒</div>
            <p class="ag-text">Најавете се за да резервирате</p>
            <div class="ag-actions">
              <RouterLink to="/login" class="ag-btn primary">🔓 Најави се</RouterLink>
              <RouterLink to="/register" class="ag-btn secondary">✨ Регистрирај се</RouterLink>
            </div>
          </div>

          <div v-else-if="sent" class="success">
            <div class="success-title">✅ Резервацијата е испратена!</div>
            <p class="success-msg">
              Контактирајте го домаќинот за конечна потврда. Симни ја PDF потврдата подолу.
            </p>
            <div v-if="lastBookingId" class="success-ref">
              📋 Број на резервација: <strong>{{ lastBookingId }}</strong>
            </div>
            <button class="btn-download-pdf" @click="downloadPdf" :disabled="generatingPdf">
              {{ generatingPdf ? '⏳ Се генерира...' : '📄 Симни PDF потврда' }}
            </button>
          </div>

          <form v-else @submit.prevent="submit">
            <div class="form-group">
              <label>Име и Презиме</label>
              <input v-model="form.name" type="text" required placeholder="Вашето име" />
            </div>
            <div class="form-group">
              <label>Е-маил</label>
              <input v-model="form.email" type="email" required placeholder="vas@email.com" />
            </div>
            <div class="form-group">
              <label>Телефон</label>
              <input v-model="form.phone" type="text" placeholder="+389..." />
            </div>
            <div class="form-group">
              <label>📅 Избери датуми</label>
              <DateCalendar
                mode="range"
                :start="form.dateFrom"
                :end="form.dateTo"
                @update:start="form.dateFrom = $event"
                @update:end="form.dateTo = $event"
              />
              <span class="date-error" v-if="dateError">⚠️ Датумот до не може да биде пред датумот од</span>
            </div>

            <!-- 💰 Пресметка на цена -->
            <div v-if="priceSummary" class="price-summary">
              <div class="ps-row">
                <span class="ps-label">{{ priceSummary.priceText }} × {{ priceSummary.nights }} {{ priceSummary.nights === 1 ? 'ноќ' : 'ноќи' }}</span>
                <span class="ps-value">{{ priceSummary.subtotal }} ден</span>
              </div>
              <div class="ps-row">
                <span class="ps-label">Сервис такса (5%)</span>
                <span class="ps-value">{{ priceSummary.fee }} ден</span>
              </div>
              <div class="ps-divider"></div>
              <div class="ps-row total">
                <span class="ps-label">💰 ВКУПНО</span>
                <span class="ps-value">{{ priceSummary.total }} ден</span>
              </div>
            </div>

            <!-- Хинт ако нема цена или нема датуми -->
            <div v-else-if="form.dateFrom && form.dateTo && !canCalculate" class="price-hint">
              💬 Цена по договор со домаќинот — контактирај за финална потврда
            </div>
            <div class="form-group">
              <label>Порака</label>
              <textarea v-model="form.message" rows="3" placeholder="Дополнителни барања..."></textarea>
            </div>
            <button type="submit">Испрати Резервација</button>
          </form>
        </div>
      </div>

      <!-- 📍 Мапа -->
      <div class="map-section" v-if="mapCoords">
        <div class="map-header">
          <h2>📍 Локација</h2>
          <p v-if="!listing.lat || !listing.lng" class="map-approx-note">
            * Приближна локација базирана на градот „{{ listing.location }}"
          </p>
        </div>
        <div id="detail-map"></div>
        <p class="map-note">* Точната адреса ќе ви биде испратена по потврда на резервацијата.</p>
      </div>

      <!-- Сподели -->
      <div class="share-wrapper">
        <ShareButtons :title="listing.title" />
      </div>

      <!-- Рецензии / коментари -->
      <ReviewBox
        :item-id="$route.params.id"
        type="listing"
        title="Остави Рецензија"
        subtitle="Доколку го имате посетено ова сместување"
      />

      <div class="back-link">
        <router-link to="/listings">← Назад кон сите огласи</router-link>
      </div>

    </div>

    <!-- 🎉 Success popup за успешна резервација -->
    <SuccessToast
      :show="showSuccessToast"
      icon="🏡"
      title="Резервацијата е успешна!"
      :message="`Барањето за резервација на „${listing?.title || 'сместувањето'}“ е испратено. PDF потврдата е автоматски симната.`"
      ok-text="Одлично!"
      @close="showSuccessToast = false"
    />

    <!-- ✏️ Edit модал за сместување (admin/owner) -->
    <Teleport to="body">
      <div v-if="editing" class="edit-overlay" @click="editing = false">
        <div class="edit-card" @click.stop>
          <button class="edit-close" @click="editing = false">&times;</button>
          <div class="edit-header listing">
            <span class="edit-icon">🏡</span>
            <div>
              <h2>Уреди Сместување</h2>
              <p>Промени детали за ова сместување</p>
            </div>
          </div>
          <form @submit.prevent="saveEdit">
            <div class="ef-group">
              <label>🏷️ Наслов <span class="req">*</span></label>
              <input v-model="editForm.title" type="text" required placeholder="Уникатна планинска куќа..." />
            </div>
            <div class="ef-row">
              <div class="ef-group">
                <label>📍 Локација</label>
                <input v-model="editForm.location" type="text" placeholder="Битола" />
              </div>
              <div class="ef-group">
                <label>💰 Цена (ден/ноќ)</label>
                <input v-model="editForm.price" type="text" placeholder="2.500 ден" />
              </div>
            </div>
            <div class="ef-group">
              <label>🖼️ URL на главна слика</label>
              <input v-model="editForm.image" type="text" placeholder="https://..." />
            </div>
            <div class="ef-group">
              <label>📝 Опис на сместувањето</label>
              <textarea v-model="editForm.description" rows="5" placeholder="Опиши го сместувањето, погодностите, локацијата..."></textarea>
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
import { generateBookingPDF } from '../utils/bookingPdf'
import { coordsFor } from '../utils/geo'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
// Fix за default marker icons во Vite/Webpack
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
  name: 'DetailView',
  components: { ReviewBox, ShareButtons, DateCalendar, SuccessToast },

  data() {
    return {
      authState,
      favState,
      listing: null,
      sent: false,
      lightboxImg: null,
      generatingPdf: false,
      lastBookingId: null,
      showSuccessToast: false,
      // ✏️ Edit модал
      editing: false,
      savingEdit: false,
      editForm: { title: '', location: '', price: '', image: '', description: '' },
      form: { name: '', email: '', phone: '', dateFrom: '', dateTo: '', message: '' }
    }
  },

  computed: {
    canEdit() {
      if (!this.authState.isLoggedIn || !this.listing) return false
      if (this.authState.isAdmin) return true
      return this.listing.userId === this.authState.user?.id
    },
    isFav() {
      if (!this.listing) return false
      const id = this.listing.id || this.$route.params.id
      return favorites.isFavorite('listing', id)
    },

    // 📍 Координати за мапа — реални ИЛИ geocoded (без jitter за detail)
    mapCoords() {
      if (!this.listing) return null
      if (typeof this.listing.lat === 'number' && typeof this.listing.lng === 'number') {
        return [this.listing.lat, this.listing.lng]
      }
      return coordsFor({
        id: this.listing.id || this.$route.params.id,
        location: this.listing.location
      }, { jitter: false })
    },
    hostBadge() {
      const b = (this.listing?.badge || '').toUpperCase()
      if (b.includes('БРЗ')) return { text: 'СУПЕР БРЗ ДОМАЌИН', cls: 'hb-fast' }
      if (b.includes('ДОМАЌИН')) return { text: 'СУПЕР ДОМАЌИН', cls: 'hb-super' }
      return null
    },

    today() {
      return new Date().toISOString().split('T')[0]
    },

    minDateTo() {
      if (!this.form.dateFrom) return this.today
      // Минимум 1 ден по датумот од
      const d = new Date(this.form.dateFrom)
      d.setDate(d.getDate() + 1)
      return d.toISOString().split('T')[0]
    },

    dateError() {
      if (!this.form.dateFrom || !this.form.dateTo) return false
      return this.form.dateTo <= this.form.dateFrom
    },

    cleanIncluded() {
      if (!this.listing || !this.listing.included) return []
      const skip = ['Македонски','Англиски']
      return this.listing.included.filter(item =>
        !skip.some(c => item.includes(c)) && item.length > 3 && item.length < 150
      ).slice(0, 15)
    },

    // Парсира скрапирана цена ("2.500 ден", "1,900.00 ден" итн.) → број
    pricePerNight() {
      if (!this.listing || !this.listing.price) return null
      const match = String(this.listing.price).match(/[\d.,]+/)
      if (!match) return null
      // Македонски формат: "2.500" = 2500, "1,900.00" = 1900
      // Хеуристика: ако има точка пред запирка → запирка е decimal (US формат)
      // Ако има само точка без запирка → точка е thousands separator (МК формат)
      let cleaned = match[0]
      const hasComma = cleaned.includes(',')
      const hasDot = cleaned.includes('.')
      if (hasComma && hasDot) {
        // "1,900.00" → US format → запирка thousands, точка decimal
        cleaned = cleaned.replace(/,/g, '')
      } else if (hasDot) {
        // "2.500" → MK format → точка е thousands
        cleaned = cleaned.replace(/\./g, '')
      } else if (hasComma) {
        // "2,500" → можеби MK thousands ИЛИ decimal — претпоставка thousands
        cleaned = cleaned.replace(/,/g, '')
      }
      const num = parseFloat(cleaned)
      return isNaN(num) ? null : num
    },

    canCalculate() {
      return this.pricePerNight !== null
    },

    priceSummary() {
      const price = this.pricePerNight
      if (!price || !this.form.dateFrom || !this.form.dateTo) return null
      const nights = Math.max(1, Math.round(
        (new Date(this.form.dateTo) - new Date(this.form.dateFrom)) / (1000 * 60 * 60 * 24)
      ))
      const subtotal = price * nights
      const fee = Math.round(subtotal * 0.05)
      const total = subtotal + fee
      const fmt = (n) => n.toLocaleString('mk-MK')
      return {
        priceText: fmt(price),
        nights,
        subtotal: fmt(subtotal),
        fee: fmt(fee),
        total: fmt(total),
        totalRaw: total
      }
    }
  },

  methods: {
    async toggleFav() {
      if (!authState.isLoggedIn) {
        this.$router.push(`/login?redirect=${encodeURIComponent(this.$route.fullPath)}&reason=favorite`)
        return
      }
      if (!this.listing) return
      // ✅ Fallback на route param ако API не врати explicit id
      const listingId = this.listing.id || this.$route.params.id
      try {
        await favorites.toggle('listing', listingId, {
          title: this.listing.title,
          image: (this.listing.images && this.listing.images[0]) || this.listing.image,
          location: this.listing.location,
          price: this.listing.price
        })
      } catch (e) {
        console.error('[favorites.toggle listing]', e)
        alert('Грешка при зачувување: ' + e.message)
      }
    },
    openEdit() {
      this.editForm = {
        title: this.listing.title || '',
        location: this.listing.location || '',
        price: this.listing.price || '',
        image: (this.listing.images && this.listing.images[0]) || this.listing.image || '',
        description: this.listing.description || ''
      }
      this.editing = true
    },
    async saveEdit() {
      this.savingEdit = true
      try {
        const res = await fetch(`http://localhost:3000/api/listing/${this.$route.params.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', ...auth.authHeader() },
          body: JSON.stringify(this.editForm)
        })
        const data = await res.json()
        if (data.success) {
          Object.assign(this.listing, this.editForm)
          if (this.listing.images && this.editForm.image) {
            this.listing.images[0] = this.editForm.image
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
      if (!confirm(`Дали си сигурен дека сакаш да го избришеш „${this.listing.title}"?`)) return
      try {
        const res = await fetch(`http://localhost:3000/api/listing/${this.$route.params.id}`, {
          method: 'DELETE',
          headers: { ...auth.authHeader() }
        })
        const data = await res.json()
        if (data.success) {
          alert('✅ Избришано!')
          this.$router.push('/listings')
        } else {
          alert('Грешка: ' + (data.error || 'Непозната'))
        }
      } catch (e) { alert('Грешка: ' + e.message) }
    },
    amenityIcon(text) {
      const t = text.toLowerCase()
      if (t.includes('wi-fi') || t.includes('wifi')) return '📶'
      if (t.includes('паркинг') || t.includes('parking')) return '🅿️'
      if (t.includes('капацитет')) return '👥'
      if (t.includes('кревет')) return '🛏️'
      if (t.includes('check in') || t.includes('чек-ин')) return '🕐'
      if (t.includes('check out') || t.includes('чек-аут')) return '🕙'
      if (t.includes('клима') || t.includes('ладење') || t.includes('греење')) return '❄️'
      if (t.includes('кујна') || t.includes('кухиња')) return '🍳'
      if (t.includes('базен')) return '🏊'
      if (t.includes('pet') || t.includes('миленич')) return '🐾'
      if (t.includes('дрвен') || t.includes('куќичка')) return '🏡'
      if (t.includes('гастро')) return '🍽️'
      if (t.includes('изолир')) return '🌿'
      if (t.includes('воздух')) return '💨'
      if (t.includes('несекој')) return '✨'
      return '✓'
    },

    openImage(index) {
      this.lightboxImg = index
    },

    prevImage() {
      const max = this.listing.images.length
      this.lightboxImg = (this.lightboxImg - 1 + max) % max
    },

    nextImage() {
      const max = this.listing.images.length
      this.lightboxImg = (this.lightboxImg + 1) % max
    },

    async submit() {
      if (!this.form.dateFrom || !this.form.dateTo) {
        alert('Те молам избери ги датумите на календарот (чек-ин и чек-аут)')
        return
      }
      if (this.dateError) return
      await fetch('http://localhost:3000/api/booking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...this.form, listingId: this.$route.params.id })
      })
      this.sent = true
      this.showSuccessToast = true  // 🎉 покажи popup
      // 📄 Автоматски генерирај + симни PDF
      this.$nextTick(() => this.downloadPdf())
    },

    async downloadPdf() {
      if (this.generatingPdf || !this.listing) return
      this.generatingPdf = true
      try {
        const result = await generateBookingPDF({
          type: 'listing',
          itemId: this.listing.id || this.$route.params.id,
          itemTitle: this.listing.title,
          itemImage: (this.listing.images && this.listing.images[0]) || this.listing.image,
          itemLocation: this.listing.location,
          price: this.listing.price,
          // 💰 пренеси ja пресметката за да биде во PDF-от
          priceSummary: this.priceSummary,
          guestName: this.form.name,
          guestEmail: this.form.email,
          guestPhone: this.form.phone,
          dateFrom: this.form.dateFrom,
          dateTo: this.form.dateTo,
          message: this.form.message
        })
        this.lastBookingId = result.bookingId
      } catch (e) {
        console.error('[PDF generation]', e)
        alert('Грешка при генерирање на PDF: ' + e.message)
      } finally {
        this.generatingPdf = false
      }
    },

    // 📍 Иницијализирај Leaflet мапа со auto-resize handling
    initDetailMap() {
      const coords = this.mapCoords
      if (!coords) return

      this.$nextTick(() => {
        const el = document.getElementById('detail-map')
        if (!el || this._mapInstance) return

        const isApprox = !this.listing?.lat || !this.listing?.lng
        const zoom = isApprox ? 12 : 15
        const map = L.map(el, { zoomControl: true, scrollWheelZoom: true })
          .setView(coords, zoom)

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '© OpenStreetMap contributors',
          maxZoom: 18
        }).addTo(map)

        const popupHtml = `
          <div style="font-family:'Segoe UI',sans-serif;text-align:center;min-width:160px;">
            <div style="font-size:1.5rem;margin-bottom:4px;">🏡</div>
            <b style="color:#2c5f7c;">${this.listing.title}</b>
            ${this.listing.location ? `<div style="font-size:0.85rem;color:#5a6b7a;margin-top:4px;">📍 ${this.listing.location}</div>` : ''}
            ${isApprox ? '<div style="font-size:0.72rem;color:#999;margin-top:6px;font-style:italic;">Приближна локација</div>' : ''}
          </div>
        `
        L.marker(coords).addTo(map).bindPopup(popupHtml).openPopup()

        L.circle(coords, {
          color: '#2c5f7c',
          fillColor: '#2c5f7c',
          fillOpacity: isApprox ? 0.12 : 0.3,
          radius: isApprox ? 1500 : 150
        }).addTo(map)

        // 🔧 Auto invalidateSize за да пинот не „плови" при scroll/resize
        const refresh = () => map.invalidateSize()
        setTimeout(refresh, 100)
        setTimeout(refresh, 300)
        setTimeout(refresh, 800)

        if ('ResizeObserver' in window) {
          this._resizeObs = new ResizeObserver(() => refresh())
          this._resizeObs.observe(el)
        }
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
    const res = await fetch(`http://localhost:3000/api/listing/${id}`)
    const data = await res.json()
    this.listing = data.listing

    // 👀 Tracking: додај во „Неодамна гледани"
    if (this.listing) {
      recentlyViewed.track('listing', this.listing.id, {
        title: this.listing.title,
        image: (this.listing.images && this.listing.images[0]) || this.listing.image,
        location: this.listing.location,
        price: this.listing.price
      })
    }

    // 📍 Иницијализирај Leaflet мапа со real ИЛИ geocoded coords
    this.initDetailMap()
  }
}
</script>

<style scoped>
.detail-page {
  min-height: 100vh;
  background: var(--c-bg);
}

/* ── Title block ГОРЕ ── */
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
  flex: 1;             /* зема преостанатиот простор */
  min-width: 0;        /* дозволи wrapping на текст наместо growing на parent */
}
.tb-row {
  display: flex;
  justify-content: space-between;
  align-items: center; /* центрирано вертикално со насловот */
  gap: 1rem;
  flex-wrap: nowrap;   /* НЕ wrap-уваj — копчето мора да остане десно */
}
.tb-actions {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  flex-shrink: 0;
  margin-left: auto;   /* фиксирано на десно дури и кога нема space-between */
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
.owner-controls {
  display: flex;
  gap: 0.5rem;
  flex-shrink: 0;
}
.oc-btn {
  padding: 0.55rem 1rem;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: 700;
  cursor: pointer;
  border: 1.5px solid;
  transition: all 0.2s;
  font-family: inherit;
}
.oc-btn.edit {
  background: white;
  color: var(--c-primary);
  border-color: var(--c-primary);
}
.oc-btn.edit:hover { background: var(--c-primary); color: white; }
.oc-btn.delete {
  background: white;
  color: #c44;
  border-color: #c44;
}
.oc-btn.delete:hover { background: #c44; color: white; }

/* ── Галерија: Airbnb 1 голема + 4 мали ── */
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
  position: relative;
  border-radius: 14px 0 0 14px;
  overflow: hidden;
  cursor: pointer;
  background: #111;
  min-height: 0;
  min-width: 0;
}
.g-main img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.4s ease;
}
.g-main:hover img { transform: scale(1.04); }

.g-side {
  display: grid;
  grid-template-columns: 1fr 1fr;
  grid-template-rows: 1fr 1fr;
  gap: 8px;
  min-height: 0;
  min-width: 0;
}
.g-thumb {
  position: relative;
  overflow: hidden;
  cursor: pointer;
  background: #111;
  min-height: 0;
  min-width: 0;
}
.g-thumb:nth-child(2) { border-radius: 0 14px 0 0; }
.g-thumb:nth-child(4) { border-radius: 0 0 14px 0; }
.g-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.4s ease;
}
.g-thumb:hover img { transform: scale(1.06); }

.g-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0,0,0,0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.8rem;
  opacity: 0;
  transition: opacity 0.3s;
}
.g-main:hover .g-overlay,
.g-thumb:hover .g-overlay { opacity: 1; }

.g-more-btn {
  position: absolute;
  bottom: 12px;
  right: 12px;
  background: white;
  color: var(--c-text);
  border: 1.5px solid var(--c-text);
  border-radius: 8px;
  padding: 0.5rem 0.9rem;
  font-size: 0.85rem;
  font-weight: 700;
  cursor: pointer;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 0.3rem;
}
.g-more-btn:hover { background: var(--c-text); color: white; }

@media (max-width: 900px) {
  .detail-title { font-size: 1.7rem; }
  .gallery-airbnb {
    grid-template-columns: 1fr;
    height: auto;
  }
  .g-main { border-radius: 14px; height: 280px; }
  .g-side { grid-template-columns: 1fr 1fr; grid-template-rows: 1fr 1fr; height: 280px; }
  .g-thumb:nth-child(2),
  .g-thumb:nth-child(4) { border-radius: 0; }
  .g-thumb { border-radius: 8px; }
}

/* ── Содржина ── */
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

/* Host badges (исто како на kajak.mk но во наши бои) */
.host-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.5rem 1.1rem;
  border-radius: 25px;
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 0.6px;
  text-transform: uppercase;
  color: white;
  box-shadow: var(--shadow-sm);
}
.hb-icon { font-size: 0.95rem; }

.hb-fast {
  background: linear-gradient(135deg, var(--c-gold), #e0a020);
  color: #4a3500;
  text-shadow: 0 1px 0 rgba(255,255,255,0.3);
}
.hb-super {
  background: linear-gradient(135deg, var(--c-accent), var(--c-accent-dark));
}

h1 {
  font-size: 2.2rem;
  margin: 0 0 0.6rem;
  color: var(--c-primary);
  font-family: 'Georgia', 'Times New Roman', serif;
  font-weight: 700;
  line-height: 1.25;
  letter-spacing: 0.3px;
}
.location {
  color: var(--c-accent);
  font-size: 1rem;
  margin-bottom: 1.2rem;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.35rem 0.9rem;
  background: var(--c-bg-soft);
  border-radius: 20px;
}
.divider {
  border: none;
  border-top: 1px solid var(--c-border);
  margin: 1.8rem 0;
}

/* Вклучено / Не е вклучено */
.included-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2rem;
  margin-bottom: 0.5rem;
}
.included-col h3 {
  font-size: 1.05rem;
  margin: 0 0 0.9rem;
  color: var(--c-primary);
  font-family: 'Georgia', serif;
  font-weight: 700;
  padding-bottom: 0.5rem;
  border-bottom: 2px solid var(--c-bg-soft);
}
.included-col ul {
  list-style: none;
  padding: 0;
  margin: 0;
}
.included-col ul li {
  padding: 0.4rem 0 0.4rem 1.4rem;
  color: var(--c-text);
  font-size: 0.93rem;
  line-height: 1.5;
  position: relative;
}
.included-col ul li::before {
  content: '✓';
  position: absolute;
  left: 0;
  top: 0.4rem;
  color: var(--c-accent);
  font-weight: 700;
}
.included-col.not ul li {
  color: var(--c-text-light);
}
.included-col.not ul li::before {
  content: '✕';
  color: #c45a5a;
}

/* Magazine стил опис */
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
.story-body p {
  color: var(--c-text);
  line-height: 1.85;
  font-size: 1rem;
  font-family: 'Segoe UI', system-ui, sans-serif;
  margin: 0 0 1.1rem;
}
.story-body p:last-child { margin-bottom: 0; }
.story-body p.lead {
  font-size: 1.1rem;
  line-height: 1.7;
  font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
  font-weight: 500;
  border-left: 4px solid var(--c-accent);
  background: var(--c-bg-soft);
  padding: 1rem 1rem 1rem 1.4rem;
  border-radius: 0 8px 8px 0;
  margin-bottom: 1.5rem;
}

/* Amenities grid */
.amenities-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.6rem;
  margin-bottom: 0.5rem;
}
.amenity-item {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  background: var(--c-bg-soft);
  border: 1px solid var(--c-border);
  border-radius: 8px;
  padding: 0.6rem 0.9rem;
  font-size: 0.9rem;
  color: var(--c-primary);
  font-weight: 500;
}
.amenity-icon { font-size: 1.1rem; flex-shrink: 0; }
.amenity-text { line-height: 1.3; }

/* Дополнителни секции */
.extra-section {
  margin-bottom: 1.8rem;
}
.extra-section:last-child { margin-bottom: 0; }
.sec-heading {
  font-size: 1.15rem;
  font-weight: 700;
  color: var(--c-primary);
  margin: 0 0 0.8rem;
  font-family: 'Georgia', serif;
  padding-bottom: 0.5rem;
  border-bottom: 2px solid var(--c-bg-soft);
  display: flex;
  align-items: center;
  gap: 0.5rem;
}
.sec-list {
  list-style: none;
  padding: 0;
  margin: 0;
}
.sec-list li {
  color: var(--c-text);
  font-size: 0.94rem;
  padding: 0.4rem 0 0.4rem 1.4rem;
  line-height: 1.6;
  position: relative;
}
.sec-list li::before {
  content: '▸';
  position: absolute;
  left: 0;
  top: 0.4rem;
  color: var(--c-accent);
  font-weight: 700;
}

/* Инфо картички */
.info-cards {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
  margin-top: 0.5rem;
}
.info-card {
  background: #f8f9fa;
  border: 1px solid #e9ecef;
  border-radius: 10px;
  padding: 0.9rem 1rem;
  display: flex;
  align-items: center;
  gap: 0.7rem;
}
.info-icon { font-size: 1.4rem; }
.info-label { font-size: 0.8rem; color: #888; display: block; }
.info-value { font-size: 1rem; font-weight: 700; color: #2c7a4b; display: block; }

/* ── Booking картичка ── */
.booking-card {
  background: var(--c-card);
  border: 1px solid var(--c-border);
  border-radius: 16px;
  padding: 1.5rem;
  box-shadow: var(--shadow-md);
}

.price { font-size: 1.9rem; font-weight: 700; color: var(--c-primary); font-family: 'Georgia', serif; }
.price-label { color: var(--c-text-muted); margin-bottom: 1rem; font-size: 0.9rem; }

.form-group { margin-bottom: 1rem; }
.form-group label { display: block; margin-bottom: 0.3rem; font-weight: 600; font-size: 0.9rem; color: var(--c-text); }
.form-group input,
.form-group textarea {
  width: 100%;
  padding: 0.65rem;
  border: 1.5px solid var(--c-border);
  border-radius: 8px;
  font-size: 0.9rem;
  box-sizing: border-box;
  font-family: inherit;
  background: var(--c-bg);
  color: var(--c-text);
}
.form-group input:focus,
.form-group textarea:focus { border-color: var(--c-primary); outline: none; background: white; }
.form-group input:disabled { background: #f0f0f0; cursor: not-allowed; opacity: 0.6; }
.form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem; }
.date-error { display: block; color: #e53935; font-size: 0.8rem; margin-top: 4px; }

/* 💰 Price summary box */
.price-summary {
  background: linear-gradient(135deg, #fff8e1, #ffeaa7);
  border: 1.5px solid #f0b542;
  border-radius: 12px;
  padding: 1rem 1.1rem;
  margin: 1rem 0 0.8rem;
  box-shadow: 0 2px 8px rgba(240,181,66,0.15);
}
.price-summary .ps-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.92rem;
  color: #4a3500;
  margin-bottom: 0.5rem;
}
.price-summary .ps-row.total {
  font-size: 1.1rem;
  font-weight: 800;
  color: var(--c-accent-dark);
  margin-bottom: 0;
}
.price-summary .ps-row.total .ps-value {
  font-size: 1.25rem;
  color: var(--c-accent-dark);
}
.price-summary .ps-label { font-weight: 600; }
.price-summary .ps-value {
  font-weight: 700;
  font-family: 'Courier New', monospace;
  letter-spacing: 0.3px;
}
.price-summary .ps-divider {
  height: 1px;
  background: rgba(74, 53, 0, 0.25);
  margin: 0.55rem 0;
}

/* Хинт за нема цена */
.price-hint {
  background: var(--c-bg-soft);
  border: 1px dashed var(--c-text-light);
  border-radius: 10px;
  padding: 0.7rem 0.9rem;
  margin: 0.8rem 0;
  font-size: 0.85rem;
  color: var(--c-text-muted);
  text-align: center;
  font-style: italic;
}

.booking-card button[type="submit"] {
  width: 100%;
  background: linear-gradient(135deg, var(--c-primary), var(--c-primary-dark));
  color: white;
  padding: 1rem;
  border: none;
  border-radius: 10px;
  font-size: 1rem;
  font-weight: 700;
  cursor: pointer;
  margin-top: 0.5rem;
  transition: all 0.2s;
}
.booking-card button[type="submit"]:hover {
  background: var(--c-accent);
  transform: translateY(-1px);
  box-shadow: 0 4px 14px rgba(13,148,136,0.4);
}

.success {
  background: linear-gradient(135deg, #e8f5f3, #d1faf5);
  border: 1.5px solid var(--c-accent);
  color: var(--c-primary-dark);
  padding: 1.3rem;
  border-radius: 12px;
  text-align: center;
  margin-bottom: 1rem;
}
.success-title {
  font-size: 1.15rem;
  font-weight: 800;
  margin-bottom: 0.5rem;
  color: var(--c-accent-dark);
}
.success-msg {
  font-size: 0.9rem;
  font-weight: 500;
  margin: 0 0 0.8rem;
  color: var(--c-text);
  line-height: 1.45;
}
.success-ref {
  background: white;
  border: 1px dashed var(--c-accent);
  padding: 0.5rem 0.8rem;
  border-radius: 8px;
  font-size: 0.82rem;
  margin: 0.6rem 0 1rem;
  color: var(--c-text);
}
.success-ref strong {
  color: var(--c-accent-dark);
  font-family: 'Courier New', monospace;
  letter-spacing: 0.5px;
}
.btn-download-pdf {
  background: linear-gradient(135deg, var(--c-accent), var(--c-accent-dark));
  color: white;
  border: none;
  padding: 0.8rem 1.6rem;
  border-radius: 25px;
  font-size: 0.95rem;
  font-weight: 700;
  cursor: pointer;
  font-family: inherit;
  box-shadow: 0 4px 14px rgba(13,148,136,0.35);
  transition: all 0.2s;
}
.btn-download-pdf:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(13,148,136,0.5);
}
.btn-download-pdf:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* Auth gate во booking card */
.auth-gate {
  text-align: center;
  padding: 1.5rem 0.5rem 0.5rem;
}
.ag-icon { font-size: 2.5rem; margin-bottom: 0.5rem; }
.ag-text {
  color: var(--c-text);
  font-size: 0.95rem;
  font-weight: 600;
  margin: 0 0 1rem;
}
.ag-actions { display: flex; flex-direction: column; gap: 0.5rem; }
.ag-btn {
  display: block;
  padding: 0.7rem 1rem;
  border-radius: 25px;
  text-decoration: none;
  font-weight: 700;
  font-size: 0.9rem;
  text-align: center;
  transition: all 0.2s;
}
.ag-btn.primary {
  background: linear-gradient(135deg, var(--c-primary), var(--c-primary-dark));
  color: white;
}
.ag-btn.primary:hover { background: var(--c-accent); transform: translateY(-1px); }
.ag-btn.secondary {
  background: white;
  color: var(--c-primary);
  border: 1.5px solid var(--c-primary);
}
.ag-btn.secondary:hover { background: var(--c-bg-soft); }

.loading {
  text-align: center;
  padding: 4rem;
  font-size: 1.2rem;
  color: #666;
}

/* Мапа */
.map-section {
  max-width: 1200px;
  margin: 0 auto 2rem;
  padding: 0 2rem;
}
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
#detail-map {
  height: 400px;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 12px rgba(0,0,0,0.12);
  z-index: 0;
}
.map-note {
  font-size: 0.82rem;
  color: var(--c-text-muted);  /* се прилагодува со темата */
  margin-top: 0.5rem;
  font-style: italic;
}

.share-wrapper {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 2rem;
}
.back-link {
  max-width: 1200px;
  margin: 0 auto 2rem;
  padding: 0 2rem;
}
.back-link a {
  color: var(--c-primary);
  text-decoration: none;
  font-weight: 600;
}
.back-link a:hover { text-decoration: underline; color: var(--c-accent); }

/* ── Респонзивно ── */
@media (max-width: 900px) {
  .detail-container { grid-template-columns: 1fr; }
  .gallery { grid-template-columns: repeat(2, 1fr); height: auto; }
  .gallery-item img { min-height: 220px; }
}
@media (max-width: 480px) {
  .gallery { grid-template-columns: repeat(2, 1fr); }
  .form-row { grid-template-columns: 1fr; }
}
</style>

<!-- Lightbox стилови — НЕ scoped, важат глобално за Teleport -->
<style>
.lb-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.93);
  z-index: 99999;
}

.lb-img {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  max-width: 80vw;
  max-height: 85vh;
  border-radius: 6px;
  box-shadow: 0 0 60px rgba(0,0,0,0.9);
  object-fit: contain;
}

.lb-close {
  position: absolute;
  top: 18px;
  right: 24px;
  background: none;
  border: none;
  color: white;
  font-size: 2.8rem;
  cursor: pointer;
  line-height: 1;
  z-index: 100000;
  width: auto;
  padding: 0;
}

.lb-prev,
.lb-next {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  background: rgba(255,255,255,0.15);
  border: none;
  color: white;
  font-size: 5rem;
  cursor: pointer;
  padding: 0.2rem 1rem;
  border-radius: 8px;
  line-height: 1;
  z-index: 100000;
  transition: background 0.2s;
  width: auto;
}

.lb-prev { left: 20px; }
.lb-next { right: 20px; }

.lb-prev:hover,
.lb-next:hover {
  background: rgba(255,255,255,0.3);
}

.lb-counter {
  position: absolute;
  bottom: 22px;
  left: 50%;
  transform: translateX(-50%);
  color: white;
  font-size: 1rem;
  background: rgba(0,0,0,0.55);
  padding: 5px 16px;
  border-radius: 20px;
  z-index: 100000;
}

/* ── ✏️ Edit модал за сместување ── */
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
.edit-header.listing {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding-bottom: 1.2rem;
  margin-bottom: 1.2rem;
  border-bottom: 2px solid #2c5f7c;
}
.edit-header.listing .edit-icon {
  font-size: 2.2rem;
  width: 56px; height: 56px;
  background: linear-gradient(135deg, #e0eef7, #b8d4e8);
  border-radius: 14px;
  display: flex; align-items: center; justify-content: center;
}
.edit-header.listing h2 {
  margin: 0;
  color: #2c5f7c;
  font-family: 'Georgia', serif;
  font-size: 1.4rem;
}
.edit-header.listing p {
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
