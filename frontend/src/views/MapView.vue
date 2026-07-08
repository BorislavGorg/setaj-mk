<template>
  <div class="map-page">
    <div class="map-container">

      <!-- Наслов — hero банер -->
      <div class="map-hero">
        <div class="mh-bg"></div>
        <div class="mh-content">
          <div class="mh-left">
            <span class="mh-badge">🗺️ ИНТЕРАКТИВНА МАПА</span>
            <h1 class="mh-title">Истражи ja Македонија</h1>
            <p class="mh-sub">Сите дестинации на едно место — кликни на пин за преглед</p>
          </div>
          <div class="mh-stats">
            <div class="mh-stat">
              <span class="mhs-num">{{ counts.listing }}</span>
              <span class="mhs-label">🏡 Сместувања</span>
            </div>
            <div class="mh-stat">
              <span class="mhs-num">{{ counts.adventure }}</span>
              <span class="mhs-label">🎢 Авантури</span>
            </div>
            <div class="mh-stat">
              <span class="mhs-num">{{ counts.gastronomy }}</span>
              <span class="mhs-label">🍽️ Ресторани</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Контрол-лента (филтри + search) -->
      <div class="map-controls">
        <div class="mc-filters">
          <label
            v-for="cat in categories"
            :key="cat.key"
            class="cat-toggle"
            :class="{ active: cat.enabled }"
          >
            <input
              type="checkbox"
              v-model="cat.enabled"
              @change="rebuildMarkers"
            />
            <span class="ct-color" :style="{ background: cat.color }"></span>
            {{ cat.label }}
            <span class="ct-count">({{ cat.count }})</span>
          </label>
        </div>
        <div class="mc-search">
          <input
            v-model="search"
            type="text"
            placeholder="Пребарај по локација или име..."
            @input="debouncedRebuild"
          />
        </div>
      </div>

      <!-- Map wrapper — contained card -->
      <div class="map-wrap">
        <!-- Loading индикатор -->
        <div v-if="loading" class="map-loading">
          <div class="spinner"></div>
          <p>Вчитување на сите дестинации...</p>
        </div>

        <!-- 🇲🇰 Reset view копче -->
        <button class="map-reset-btn" @click="resetView" title="Прикажи цела Македонија">
          🇲🇰 Цела Македонија
        </button>

        <!-- 💡 Scroll hint overlay -->
        <div v-if="showScrollHint" class="scroll-hint">
          <span class="sh-icon">🖱️</span>
          Користи <kbd>Ctrl</kbd> + scroll за зумирање
        </div>

        <!-- Самата мапа -->
        <div id="big-map" :class="{ 'is-loading': loading }"></div>
      </div>

      <!-- Стат барче на дното -->
      <div class="map-footer">
        <div class="mf-stat">
          <strong>{{ visibleCount }}</strong> прикажани од {{ totalItems }}
        </div>
        <div class="mf-stat">🏡 {{ counts.listing }} сместувања</div>
        <div class="mf-stat">🎢 {{ counts.adventure }} авантури</div>
        <div class="mf-stat">🍽️ {{ counts.gastronomy }} ресторани</div>
      </div>

    </div>
  </div>
</template>

<script>
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import 'leaflet.markercluster/dist/MarkerCluster.css'
import 'leaflet.markercluster/dist/MarkerCluster.Default.css'
import 'leaflet.markercluster'
import { coordsFor } from '../utils/geo'

const COLORS = {
  listing: '#2c5f7c',
  adventure: '#f0b542',
  gastronomy: '#0d9488'
}

const ICONS = {
  listing: '🏡',
  adventure: '🎢',
  gastronomy: '🍽️'
}

// Прави custom div-base пин со типска боја
function buildDivIcon(type) {
  return L.divIcon({
    className: 'custom-pin',
    html: `<div class="pin-inner" style="background:${COLORS[type]}">
             <span class="pin-emoji">${ICONS[type]}</span>
           </div>
           <div class="pin-tail" style="border-top-color:${COLORS[type]}"></div>`,
    iconSize: [34, 44],
    iconAnchor: [17, 44],
    popupAnchor: [0, -40]
  })
}

export default {
  name: 'MapView',
  data() {
    return {
      map: null,
      markerLayer: null,
      listings: [],
      adventures: [],
      gastronomies: [],
      loading: true,
      search: '',
      categories: [
        { key: 'listing', label: 'Сместувања', icon: '🏡', color: COLORS.listing, enabled: true, count: 0 },
        { key: 'adventure', label: 'Авантури', icon: '🎢', color: COLORS.adventure, enabled: true, count: 0 },
        { key: 'gastronomy', label: 'Ресторани', icon: '🍽️', color: COLORS.gastronomy, enabled: true, count: 0 }
      ],
      visibleCount: 0,
      pollInterval: null,
      showScrollHint: false
    }
  },
  computed: {
    totalItems() {
      return this.listings.length + this.adventures.length + this.gastronomies.length
    },
    counts() {
      return {
        listing: this.listings.length,
        adventure: this.adventures.length,
        gastronomy: this.gastronomies.length
      }
    }
  },
  methods: {
    async fetchAll() {
      try {
        const [r1, r2, r3] = await Promise.all([
          fetch('http://localhost:3000/api/listings').then(r => r.json()),
          fetch('http://localhost:3000/api/adventures').then(r => r.json()),
          fetch('http://localhost:3000/api/gastronomies').then(r => r.json())
        ])
        this.listings = r1.listings || []
        this.adventures = r2.adventures || []
        this.gastronomies = r3.gastronomies || []
        this.categories[0].count = this.listings.length
        this.categories[1].count = this.adventures.length
        this.categories[2].count = this.gastronomies.length
      } catch (e) {
        console.error('Fetch error', e)
      }
    },

    initMap() {
      // 🇲🇰 Граници на Македонија (со мало padding) — НЕ дозволи да се излезе
      const MK_BOUNDS = L.latLngBounds(
        L.latLng(40.75, 20.35),   // југозапад
        L.latLng(42.45, 23.10)    // североисток
      )

      // 🚀 Canvas renderer (10x побрз за многу маркери)
      this.map = L.map('big-map', {
        center: [41.6086, 21.7453],
        zoom: 8,
        minZoom: 8,                     // не дозволи премногу zoom-out (нема губење)
        maxZoom: 18,
        scrollWheelZoom: false,         // 🆕 OFF default → Ctrl+scroll за зум (нема trap)
        preferCanvas: true,
        zoomSnap: 0.5,                  // 🆕 поглатко зумирање (помали чекори)
        wheelDebounceTime: 30,          // 🆕 побрз одговор на scroll wheel
        wheelPxPerZoomLevel: 80,
        markerZoomAnimation: true,
        fadeAnimation: false,
        maxBounds: MK_BOUNDS,
        maxBoundsViscosity: 1.0
      })
      this._mkBounds = MK_BOUNDS

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19,
        minZoom: 8,
        keepBuffer: 6,                  // 🆕 повеќе кеширани тайли наоколу (помалку празно)
        updateWhenZooming: false,
        updateWhenIdle: true,           // 🆕 освежи штом zoom заврши
        bounds: MK_BOUNDS
      }).addTo(this.map)

      // 🚀 OPTIMIZATION 2: Marker clustering — 1500 пинови → ~30 кластери
      this.markerLayer = L.markerClusterGroup({
        chunkedLoading: true,           // додавај маркери во chunks (не блокирај UI)
        chunkInterval: 50,
        chunkDelay: 10,
        disableClusteringAtZoom: 15,    // на zoom 15+ → поединечни пинови (без cluster)
        spiderfyOnMaxZoom: true,
        spiderfyDistanceMultiplier: 1.5, // спред пинови на разумна дистанца кога exposed
        showCoverageOnHover: false,
        zoomToBoundsOnClick: true,
        maxClusterRadius: 50,           // ~50px кластер радиус
        animate: false,                 // 🆕 ИНСТАНТ re-cluster (без анимациски delay при зум)
        animateAddingMarkers: false,    // не aниmирaj при додавање — побрзо
        iconCreateFunction: (cluster) => {
          const count = cluster.getChildCount()
          // Категоризирај по бoja според бројот
          let cls = 'cluster-sm'
          if (count >= 100) cls = 'cluster-lg'
          else if (count >= 25) cls = 'cluster-md'
          return L.divIcon({
            html: `<div class="cluster-inner"><span>${count}</span></div>`,
            className: `marker-cluster-custom ${cls}`,
            iconSize: L.point(44, 44)
          })
        }
      }).addTo(this.map)

      // 🖱️ GESTURE HANDLING — Ctrl+scroll за зум, обичен scroll = страната скрола
      // Со ова НЕ се заглавуваш во мапата кога скролаш по страната
      const container = this.map.getContainer()
      this._wheelHandler = (e) => {
        if (e.ctrlKey || e.metaKey) {
          // Ctrl држен → дозволи зум на мапа
          e.preventDefault()
          if (!this.map.scrollWheelZoom.enabled()) {
            this.map.scrollWheelZoom.enable()
          }
          this.showScrollHint = false
        } else {
          // Обичен scroll → исклучи зум, дозволи страна да скрола
          if (this.map.scrollWheelZoom.enabled()) {
            this.map.scrollWheelZoom.disable()
          }
          // Покажи hint краткотрајно
          this.showScrollHint = true
          if (this._hintTimer) clearTimeout(this._hintTimer)
          this._hintTimer = setTimeout(() => { this.showScrollHint = false }, 1500)
        }
      }
      container.addEventListener('wheel', this._wheelHandler, { passive: false })

      // 🔧 invalidateSize() САМО иницијално (за точна големина на container-от)
      setTimeout(() => this.map.invalidateSize(), 100)
      setTimeout(() => this.map.invalidateSize(), 500)
    },

    // 🚀 OPTIMIZATION 3: Cache на icons (не правиме нов на секој маркер)
    getCachedIcon(type) {
      if (!this._iconCache) this._iconCache = {}
      if (!this._iconCache[type]) {
        this._iconCache[type] = buildDivIcon(type)
      }
      return this._iconCache[type]
    },

    rebuildMarkers() {
      if (!this.map || !this.markerLayer) return

      // 🚀 OPTIMIZATION 4: Earlу exit + batch processing
      const startTime = performance.now()
      this.markerLayer.clearLayers()

      const catMap = {
        listing: this.categories[0].enabled,
        adventure: this.categories[1].enabled,
        gastronomy: this.categories[2].enabled
      }
      const q = this.search.trim().toLowerCase()

      // 🚀 OPTIMIZATION 5: Build markers in batch, добавај ги одеднаш
      // (markercluster .addLayers() е оптимизиран — побрзо од .addLayer() во for loop)
      const markers = []
      const datasets = [
        { items: this.listings, type: 'listing' },
        { items: this.adventures, type: 'adventure' },
        { items: this.gastronomies, type: 'gastronomy' }
      ]

      for (const { items, type } of datasets) {
        if (!catMap[type]) continue
        const icon = this.getCachedIcon(type)

        for (let i = 0; i < items.length; i++) {
          const item = items[i]
          // Search филтер
          if (q) {
            const txt = ((item.title || '') + ' ' + (item.location || '')).toLowerCase()
            if (!txt.includes(q)) continue
          }
          // 🎯 Coords БЕЗ jitter — пинови точно во центарот на градот
          // (исто како на detail страна). Cluster-от ги бројат по град.
          const c = coordsFor(item, { jitter: false })
          if (!c) continue

          // 🚀 OPTIMIZATION 6: Lazy popup со autoPan (popup секогаш целосно видлив)
          const marker = L.marker(c, { icon })
          marker._itemRef = item
          marker._itemType = type
          marker._coords = c
          marker.bindPopup(() => this.buildPopupHtml(marker._itemRef, marker._itemType), {
            maxWidth: 280,
            minWidth: 240,
            // ✅ autoPan со padding → popup секогаш цел во view (не се сече на врвот)
            autoPan: true,
            autoPanPaddingTopLeft: L.point(25, 45),
            autoPanPaddingBottomRight: L.point(25, 25),
            keepInView: true,
            closeButton: true,
            autoClose: true,
            closeOnClick: false
          })
          markers.push(marker)
        }
      }

      // 🚀 BATCH ADD — клучно за performance со clustering
      this.markerLayer.addLayers(markers)
      this.visibleCount = markers.length

      const elapsed = (performance.now() - startTime).toFixed(0)
      console.log(`[Map] Rendered ${markers.length} markers in ${elapsed}ms`)
    },

    // 🚀 OPTIMIZATION 7: Debounced search rebuild
    debouncedRebuild() {
      if (this._searchTimer) clearTimeout(this._searchTimer)
      this._searchTimer = setTimeout(() => {
        this.rebuildMarkers()
      }, 250)
    },

    // 🇲🇰 Reset на цела Македонија
    resetView() {
      if (!this.map) return
      this.map.closePopup()
      this.map.flyTo([41.6086, 21.7453], 8, { animate: true, duration: 0.6 })
    },

    buildPopupHtml(item, type) {
      const link = type === 'listing'
        ? `/listing/${item.id}`
        : type === 'adventure'
          ? `/adventure/${item.id}`
          : `/gastronomy/${item.id}`

      const img = (item.images && item.images[0]) || item.image || ''
      const priceTag = item.price ? `<div class="pp-price">💰 ${item.price}</div>` : ''
      const typeBadge = type === 'listing' ? '🏡 Сместување'
                      : type === 'adventure' ? '🎢 Авантура'
                      : '🍽️ Ресторан'

      // 🚀 OPTIMIZATION 8: loading="lazy" + decoding="async" на img
      return `
        <div class="map-popup">
          ${img ? `<div class="pp-img-wrap"><img src="${img}" alt="${item.title || ''}" loading="lazy" decoding="async" /></div>` : ''}
          <div class="pp-body">
            <div class="pp-type">${typeBadge}</div>
            <div class="pp-title">${item.title || ''}</div>
            ${item.location ? `<div class="pp-loc">📍 ${item.location}</div>` : ''}
            ${priceTag}
            <a href="${link}" class="pp-btn">Разгледај →</a>
          </div>
        </div>
      `
    }
  },
  async mounted() {
    // ⚠️ ВАЖНО: чекаме next tick за DOM пред initMap — инаку #big-map div не постои
    await this.$nextTick()
    this.initMap()

    // Сега fetch + rebuild — мапата е сигурно подготвена
    await this.fetchAll()
    this.loading = false
    this.rebuildMarkers()

    // 🚀 Smart polling — освежи кога:
    //   (а) пристигнале нови ставки (≥10), ИЛИ
    //   (б) background coords preload-от полнел нови GPS координати (≥20)
    const countWithCoords = () =>
      this.listings.filter(l => typeof l.lat === 'number').length +
      this.adventures.filter(a => typeof a.lat === 'number').length +
      this.gastronomies.filter(g => typeof g.lat === 'number').length

    let lastTotal = this.totalItems
    let lastCoords = countWithCoords()
    this.pollInterval = setInterval(async () => {
      await this.fetchAll()
      const delta = this.totalItems - lastTotal
      const coordsNow = countWithCoords()
      const coordsDelta = coordsNow - lastCoords
      // Освежи ако: нови ставки ИЛИ нови координати populated
      if (delta >= 10 || coordsDelta >= 20) {
        this.rebuildMarkers()
        lastTotal = this.totalItems
        lastCoords = coordsNow
      }
    }, 5000)

    // Полл подолго (5 мин) — coords preload-от трае неколку минути
    setTimeout(() => {
      if (this.pollInterval) {
        clearInterval(this.pollInterval)
        this.pollInterval = null
        this.rebuildMarkers()  // 🔄 финален catch-all
      }
    }, 300000)
  },
  beforeUnmount() {
    if (this.pollInterval) clearInterval(this.pollInterval)
    if (this._searchTimer) clearTimeout(this._searchTimer)
    if (this._hintTimer) clearTimeout(this._hintTimer)
    if (this.map && this._wheelHandler) {
      this.map.getContainer().removeEventListener('wheel', this._wheelHandler)
    }
    if (this.markerLayer) {
      this.markerLayer.clearLayers()
      this.markerLayer = null
    }
    if (this.map) {
      this.map.remove()
      this.map = null
    }
    this._iconCache = null
  }
}
</script>

<style scoped>
.map-page {
  min-height: 100vh;
  background: var(--c-bg);
  padding: 2rem 0 3rem;
}

/* Contained container — НЕ full width, со простор наоколу за scroll */
.map-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 5%;
}

/* 🗺️ Hero банер */
.map-hero {
  position: relative;
  border-radius: 18px;
  overflow: hidden;
  margin-bottom: 1.3rem;
  box-shadow: var(--shadow-md);
}
.mh-bg {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(circle at 15% 20%, rgba(45,212,191,0.35), transparent 45%),
    radial-gradient(circle at 85% 80%, rgba(240,181,66,0.25), transparent 50%),
    linear-gradient(135deg, var(--c-primary-dark) 0%, var(--c-primary) 50%, var(--c-accent-dark) 100%);
}
.mh-bg::after {
  /* суптилен dotted pattern */
  content: '';
  position: absolute;
  inset: 0;
  background-image: radial-gradient(rgba(255,255,255,0.08) 1.5px, transparent 1.5px);
  background-size: 22px 22px;
}
.mh-content {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.5rem;
  flex-wrap: wrap;
  padding: 1.6rem 2rem;
}
.mh-badge {
  display: inline-block;
  background: rgba(255,255,255,0.18);
  border: 1px solid rgba(255,255,255,0.35);
  color: white;
  padding: 0.3rem 0.9rem;
  border-radius: 20px;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 1.5px;
  margin-bottom: 0.7rem;
}
.mh-title {
  font-size: 2.1rem;
  font-family: 'Georgia', serif;
  font-weight: 800;
  color: white;
  margin: 0 0 0.4rem;
  text-shadow: 0 2px 12px rgba(0,0,0,0.3);
  letter-spacing: 0.3px;
}
.mh-sub {
  font-size: 1rem;
  color: rgba(255,255,255,0.92);
  margin: 0;
  font-style: italic;
}
/* Стат картички десно */
.mh-stats {
  display: flex;
  gap: 0.8rem;
  flex-wrap: wrap;
}
.mh-stat {
  background: rgba(255,255,255,0.15);
  border: 1px solid rgba(255,255,255,0.25);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
  border-radius: 14px;
  padding: 0.8rem 1.1rem;
  text-align: center;
  min-width: 92px;
  transition: transform 0.2s, background 0.2s;
}
.mh-stat:hover {
  transform: translateY(-3px);
  background: rgba(255,255,255,0.25);
}
.mhs-num {
  display: block;
  font-size: 1.6rem;
  font-weight: 800;
  color: white;
  font-family: 'Georgia', serif;
  line-height: 1;
  margin-bottom: 0.35rem;
}
.mhs-label {
  display: block;
  font-size: 0.74rem;
  color: rgba(255,255,255,0.9);
  font-weight: 600;
  white-space: nowrap;
}

/* Контроли — STICKY под навбарот, видливи цело време на /map */
.map-controls {
  background: linear-gradient(135deg, var(--c-primary-dark), var(--c-primary));
  padding: 0.8rem 1.2rem;
  display: flex;
  flex-wrap: wrap;
  gap: 0.8rem;
  align-items: center;
  border-radius: 14px 14px 0 0;
  box-shadow: 0 4px 14px rgba(0,0,0,0.18);
  position: sticky;
  top: 66px;            /* висина на navbar — лепи под него */
  z-index: 50;
}

/* Map wrapper — релативно за да loading биде overlay */
.map-wrap {
  position: relative;
  overflow: hidden;   /* за заоблени рабови на мапата */
}

/* 💡 Scroll hint overlay — се појавува кога скролаш без Ctrl */
.scroll-hint {
  position: absolute;
  inset: 0;
  z-index: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.6rem;
  background: rgba(26, 39, 51, 0.55);
  color: white;
  font-size: 1.1rem;
  font-weight: 600;
  pointer-events: none;   /* да не блокира интеракција */
  animation: hintFade 0.2s ease;
}
.scroll-hint .sh-icon { font-size: 1.4rem; }
.scroll-hint kbd {
  background: white;
  color: var(--c-primary-dark);
  padding: 0.15rem 0.55rem;
  border-radius: 6px;
  font-weight: 800;
  font-family: monospace;
  box-shadow: 0 2px 4px rgba(0,0,0,0.3);
}
@keyframes hintFade {
  from { opacity: 0; }
  to { opacity: 1; }
}
.mc-filters {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
  flex: 1;
}
.cat-toggle {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.4rem 0.85rem;
  border-radius: 20px;
  border: 1.5px solid rgba(255,255,255,0.3);
  background: rgba(255,255,255,0.12);
  cursor: pointer;
  font-size: 0.82rem;
  font-weight: 600;
  color: rgba(255,255,255,0.85);
  transition: all 0.2s;
  user-select: none;
}
.cat-toggle:hover {
  background: rgba(255,255,255,0.22);
  border-color: rgba(255,255,255,0.5);
}
.cat-toggle.active {
  background: white;
  border-color: white;
  color: var(--c-primary-dark);
  box-shadow: 0 2px 8px rgba(0,0,0,0.2);
}
.cat-toggle.active .ct-count {
  color: var(--c-text-muted);
}
.cat-toggle input { display: none; }
.ct-color {
  width: 12px; height: 12px;
  border-radius: 50%;
  display: inline-block;
  border: 1px solid rgba(255,255,255,0.4);
}
.ct-count {
  font-size: 0.78rem;
  color: rgba(255,255,255,0.75);
  font-weight: 500;
}

/* Search input — фиксна ширина, десно */
.mc-search {
  width: 240px;
  flex-shrink: 0;
  margin-left: auto;
}
.mc-search input {
  padding: 0.5rem 1rem;
  border: 1.5px solid rgba(255,255,255,0.3);
  border-radius: 20px;
  font-size: 0.88rem;
  outline: none;
  background: rgba(255,255,255,0.15);
  color: white;
  width: 100%;
  transition: all 0.2s;
}
.mc-search input::placeholder {
  color: rgba(255,255,255,0.65);
}
.mc-search input:focus {
  background: white;
  color: var(--c-text);
  border-color: white;
}
.mc-search input:focus::placeholder {
  color: var(--c-text-light);
}

/* Loading */
.map-loading {
  position: absolute;
  top: 50%; left: 50%;
  transform: translate(-50%, -50%);
  z-index: 500;
  background: white;
  padding: 1.5rem 2rem;
  border-radius: 14px;
  box-shadow: 0 8px 24px rgba(0,0,0,0.2);
  text-align: center;
  color: var(--c-primary);
  font-weight: 600;
}
.spinner {
  width: 32px; height: 32px;
  border: 3px solid var(--c-border);
  border-top-color: var(--c-accent);
  border-radius: 50%;
  margin: 0 auto 0.7rem;
  animation: spin 0.8s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }

/* Map контејнер — фиксна висина (contained card, не огромна) */
#big-map {
  width: 100%;
  height: 560px;               /* фиксна разумна висина */
  z-index: 1;
}
#big-map.is-loading { opacity: 0.5; }

/* 🇲🇰 Reset view копче */
.map-reset-btn {
  position: absolute;
  top: 12px;
  right: 12px;
  z-index: 500;
  background: white;
  border: 2px solid var(--c-primary);
  color: var(--c-primary);
  padding: 0.5rem 0.9rem;
  border-radius: 22px;
  font-size: 0.85rem;
  font-weight: 700;
  cursor: pointer;
  font-family: inherit;
  box-shadow: 0 3px 10px rgba(0,0,0,0.25);
  transition: all 0.2s;
}
.map-reset-btn:hover {
  background: var(--c-primary);
  color: white;
  transform: translateY(-1px);
  box-shadow: 0 5px 14px rgba(0,0,0,0.3);
}

/* Footer стат бар — компактен */
.map-footer {
  background: var(--c-card);
  border: 1px solid var(--c-border);
  border-top: none;
  border-radius: 0 0 14px 14px;
  padding: 0.7rem 1.2rem;
  display: flex;
  flex-wrap: wrap;
  gap: 1.2rem;
  font-size: 0.82rem;
  color: var(--c-text-muted);
  justify-content: center;
  align-items: center;
  box-shadow: var(--shadow-sm);
}
.mf-stat {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
}
.mf-stat strong {
  color: var(--c-primary);
  font-weight: 800;
  font-size: 1rem;
}

@media (max-width: 800px) {
  .map-container { padding: 0 3%; }
  .mh-content { flex-direction: column; align-items: flex-start; padding: 1.3rem 1.4rem; }
  .mh-title { font-size: 1.6rem; }
  .mh-stats { width: 100%; }
  .mh-stat { flex: 1; min-width: 0; padding: 0.6rem 0.5rem; }
  .mhs-num { font-size: 1.3rem; }
  .mhs-label { font-size: 0.68rem; }
  .map-controls { padding: 0.6rem 0.8rem; gap: 0.5rem; }
  .mc-search { width: 100%; min-width: 0; }
  .cat-toggle { padding: 0.35rem 0.7rem; font-size: 0.78rem; }
  #big-map { height: 450px; }
}
</style>

<!-- ── Глобален стил за Leaflet пинови + cluster + попап ── -->
<style>
/* ═══ Marker Cluster — custom стилови ═══ */
.marker-cluster-custom {
  background: transparent !important;
  border: none !important;
}
.marker-cluster-custom .cluster-inner {
  width: 44px; height: 44px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 800;
  font-size: 14px;
  font-family: 'Segoe UI', system-ui, sans-serif;
  border: 3px solid white;
  box-shadow: 0 3px 10px rgba(0,0,0,0.35);
  transition: transform 0.15s;
}
.marker-cluster-custom:hover .cluster-inner {
  transform: scale(1.1);
}

/* Cluster големини — по број на маркери */
.marker-cluster-custom.cluster-sm .cluster-inner {
  background: linear-gradient(135deg, #4a8baa, #2c5f7c);
}
.marker-cluster-custom.cluster-md .cluster-inner {
  width: 50px; height: 50px;
  background: linear-gradient(135deg, #14b8a6, #0d9488);
  font-size: 15px;
}
.marker-cluster-custom.cluster-lg .cluster-inner {
  width: 58px; height: 58px;
  background: linear-gradient(135deg, #f0b542, #d97706);
  font-size: 16px;
  color: #4a3500;
  border-width: 4px;
}

/* Hide default cluster styles (override leaflet defaults) */
.marker-cluster-small,
.marker-cluster-medium,
.marker-cluster-large {
  background-color: transparent !important;
}
.marker-cluster-small div,
.marker-cluster-medium div,
.marker-cluster-large div {
  background-color: transparent !important;
}

.custom-pin {
  background: none !important;
  border: none !important;
  display: flex;
  flex-direction: column;
  align-items: center;
}
.custom-pin .pin-inner {
  width: 34px;
  height: 34px;
  border-radius: 50% 50% 50% 0;
  transform: rotate(-45deg);
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid white;
  box-shadow: 0 3px 8px rgba(0,0,0,0.4);
  transition: transform 0.2s;
}
.custom-pin .pin-inner:hover {
  transform: rotate(-45deg) scale(1.15);
}
.custom-pin .pin-emoji {
  transform: rotate(45deg);
  font-size: 16px;
  line-height: 1;
}
.custom-pin .pin-tail { display: none; }

/* Попап */
.leaflet-popup-content-wrapper {
  border-radius: 12px !important;
  padding: 0 !important;
  overflow: hidden;
  box-shadow: 0 8px 24px rgba(0,0,0,0.3);
}
.leaflet-popup-content {
  margin: 0 !important;
  width: 260px !important;
}
.map-popup {
  font-family: 'Segoe UI', system-ui, sans-serif;
}
.map-popup .pp-img-wrap {
  width: 100%;
  height: 140px;
  overflow: hidden;
}
.map-popup .pp-img-wrap img {
  width: 100%; height: 100%;
  object-fit: cover;
  display: block;
}
.map-popup .pp-body { padding: 0.8rem 0.9rem 0.9rem; }
.map-popup .pp-type {
  font-size: 0.72rem;
  font-weight: 700;
  color: #0d9488;
  letter-spacing: 0.5px;
  margin-bottom: 0.3rem;
  text-transform: uppercase;
}
.map-popup .pp-title {
  font-size: 1rem;
  font-weight: 700;
  color: #1a2733;
  margin: 0 0 0.4rem;
  line-height: 1.3;
}
.map-popup .pp-loc {
  font-size: 0.82rem;
  color: #5a6b7a;
  margin-bottom: 0.3rem;
}
.map-popup .pp-price {
  font-size: 0.88rem;
  color: #0d9488;
  font-weight: 700;
  margin-bottom: 0.6rem;
}
.map-popup .pp-btn {
  display: inline-block;
  background: linear-gradient(135deg, #2c5f7c, #1a4561);
  color: white !important;
  padding: 0.45rem 0.95rem;
  border-radius: 18px;
  font-size: 0.82rem;
  font-weight: 700;
  text-decoration: none;
  transition: all 0.2s;
}
.map-popup .pp-btn:hover {
  background: linear-gradient(135deg, #0d9488, #0f766e);
  transform: translateY(-1px);
}

/* ── X (close) копче — кружно, чисто, врз сликата ── */
.leaflet-popup-close-button {
  width: 28px !important;
  height: 28px !important;
  top: 8px !important;
  right: 8px !important;
  background: rgba(255,255,255,0.95) !important;
  border-radius: 50% !important;
  color: #333 !important;
  font-size: 20px !important;
  font-weight: 700 !important;
  line-height: 26px !important;
  text-align: center !important;
  box-shadow: 0 2px 6px rgba(0,0,0,0.25) !important;
  transition: all 0.15s !important;
  padding: 0 !important;
}
.leaflet-popup-close-button:hover {
  background: #c44 !important;
  color: white !important;
  transform: scale(1.1);
}

/* Tip (стрелка) на попап */
.leaflet-popup-tip {
  box-shadow: 0 4px 10px rgba(0,0,0,0.15);
}
</style>
