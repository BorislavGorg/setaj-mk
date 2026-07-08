<template>
  <div>
    <!-- Hero -->
    <div class="hero">
      <svg class="svg-defs" width="0" height="0">
        <defs>
          <filter id="sharpen">
            <feConvolveMatrix order="3" preserveAlpha="true"
              kernelMatrix="0 -0.5 0  -0.5 3 -0.5  0 -0.5 0" />
          </filter>
        </defs>
      </svg>

      <div class="hero-bg"></div>
      <div class="hero-content">
        <h1>Шетај<span class="hero-dot">.мк</span></h1>
        <p class="tagline-1">{{ $t('home.tagline1') }}</p>
        <p class="tagline-2">{{ $t('home.tagline2') }}</p>
        <RouterLink to="/listings" class="btn-hero">{{ $t('home.ctaBtn') }}</RouterLink>
      </div>
    </div>

    <!-- ── КАТЕГОРИИ ── -->
    <div class="container categories-section alt-bg">
      <div class="section-header">
        <h2 class="section-title">{{ $t('home.categoriesTitle') }}</h2>
        <p class="section-sub">{{ $t('home.categoriesSub') }}</p>
      </div>
      <div class="categories-grid">
        <RouterLink to="/listings" class="cat-card">
          <div class="cat-img" :style="{ backgroundImage: `url(${categoryImage('listing')})` }"></div>
          <div class="cat-overlay"></div>
          <div class="cat-content">
            <span class="cat-icon">🏡</span>
            <h3 class="cat-title">{{ $t('home.catListings') }}</h3>
            <span class="cat-btn">{{ $t('home.catBtn') }}</span>
          </div>
        </RouterLink>

        <RouterLink to="/adventures" class="cat-card">
          <div class="cat-img" :style="{ backgroundImage: `url(${categoryImage('adventure')})` }"></div>
          <div class="cat-overlay"></div>
          <div class="cat-content">
            <span class="cat-icon">🎢</span>
            <h3 class="cat-title">{{ $t('home.catAdventures') }}</h3>
            <span class="cat-btn">{{ $t('home.catBtn') }}</span>
          </div>
        </RouterLink>

        <RouterLink to="/gastronomy" class="cat-card">
          <div class="cat-img" :style="{ backgroundImage: `url(${categoryImage('gastronomy')})` }"></div>
          <div class="cat-overlay"></div>
          <div class="cat-content">
            <span class="cat-icon">🍽️</span>
            <h3 class="cat-title">{{ $t('home.catGastro') }}</h3>
            <span class="cat-btn">{{ $t('home.catBtn') }}</span>
          </div>
        </RouterLink>
      </div>
    </div>

    <!-- ── 👀 НЕОДАМНА ГЛЕДАНИ / Продолжи каде што застана ── -->
    <div v-if="recentState.items.length" class="container recent-container">
      <div class="section-header">
        <h2 class="section-title">👀 Продолжи каде што застана</h2>
        <p class="section-sub">Последните места што ги разгледа</p>
      </div>
      <div class="recent-scroller">
        <RouterLink
          v-for="item in recentState.items"
          :key="item.type + ':' + item.id"
          :to="recentlyViewed.linkFor(item)"
          class="recent-card"
        >
          <div class="rc-img-wrap">
            <img v-if="item.image" :src="item.image" :alt="item.title" />
            <div v-else class="rc-img-placeholder">📷</div>
            <span class="rc-type-badge" :class="'tp-' + item.type">{{ typeLabel(item.type) }}</span>
            <button
              class="rc-remove"
              @click.stop.prevent="removeRecent(item)"
              title="Отстрани од историја"
            >✕</button>
          </div>
          <div class="rc-body">
            <h4 class="rc-title">{{ item.title }}</h4>
            <p v-if="item.location" class="rc-loc">📍 {{ item.location }}</p>
            <p class="rc-time">{{ relativeTime(item.visitedAt) }}</p>
          </div>
        </RouterLink>
      </div>
    </div>

    <!-- ── ПРЕПОРАЧАНИ СМЕСТУВАЊА ── -->
    <div class="container">
      <div class="section-header">
        <h2 class="section-title">{{ $t('home.featuredListings') }}</h2>
        <p class="section-sub">{{ $t('home.featuredListingsSub') }}</p>
      </div>
      <div v-if="loadingListings" class="loading">Се вчитува...</div>
      <div v-else-if="featuredListings.length === 0" class="loading">Нема препорачани сместувања.</div>
      <div v-else class="grid">
        <ListingCard v-for="l in featuredListings" :key="l.id" :listing="l" />
      </div>
    </div>

    <!-- ── ПРЕПОРАЧАНИ АВАНТУРИ ── -->
    <div class="container alt-bg">
      <div class="section-header">
        <h2 class="section-title">{{ $t('home.featuredAdventures') }}</h2>
        <p class="section-sub">{{ $t('home.featuredAdventuresSub') }}</p>
      </div>
      <div v-if="loadingAdventures" class="loading">Се вчитува...</div>
      <div v-else-if="featuredAdventures.length === 0" class="loading">Нема препорачани авантури.</div>
      <div v-else class="grid grid-4">
        <RouterLink
          v-for="a in featuredAdventures"
          :key="a.id"
          :to="`/adventure/${a.id}`"
          class="mini-card"
        >
          <button
            class="fav-btn"
            :class="{ active: isFav('adventure', a.id) }"
            @click.stop.prevent="toggleFav('adventure', a)"
            :title="isFav('adventure', a.id) ? 'Отстрани од омилени' : 'Додај во омилени'"
          >{{ isFav('adventure', a.id) ? '♥' : '♡' }}</button>
          <img :src="a.image" :alt="a.title" />
          <div class="mini-body">
            <span class="mini-loc" v-if="a.location">
              <span class="loc-icon">🧭</span>
              <span class="loc-text">{{ a.location }}</span>
            </span>
            <h3>{{ a.title }}</h3>
          </div>
        </RouterLink>
      </div>
    </div>

    <!-- ── ПРЕПОРАЧАНИ РЕСТОРАНИ ── -->
    <div class="container featured-gastro">
      <div class="section-header">
        <h2 class="section-title">{{ $t('home.featuredGastro') }}</h2>
        <p class="section-sub">{{ $t('home.featuredGastroSub') }}</p>
      </div>
      <div v-if="loadingGastro" class="loading">Се вчитува...</div>
      <div v-else-if="featuredGastronomy.length === 0" class="loading">Нема препорачани ресторани.</div>
      <div v-else class="grid grid-4">
        <RouterLink
          v-for="g in featuredGastronomy"
          :key="g.id"
          :to="`/gastronomy/${g.id}`"
          class="mini-card"
        >
          <button
            class="fav-btn"
            :class="{ active: isFav('gastronomy', g.id) }"
            @click.stop.prevent="toggleFav('gastronomy', g)"
            :title="isFav('gastronomy', g.id) ? 'Отстрани од омилени' : 'Додај во омилени'"
          >{{ isFav('gastronomy', g.id) ? '♥' : '♡' }}</button>
          <img :src="g.image" :alt="g.title" />
          <div class="mini-body">
            <span class="mini-loc" v-if="g.location">
              <span class="loc-icon">🧭</span>
              <span class="loc-text">{{ g.location }}</span>
            </span>
            <h3>{{ g.title }}</h3>
          </div>
        </RouterLink>
      </div>
    </div>
  </div>
</template>

<script>
import ListingCard from '../components/ListingCard.vue'
import { favorites, favState } from '../stores/favorites'
import { authState } from '../stores/auth'
import { recentlyViewed, recentState } from '../stores/recentlyViewed'

export default {
  components: { ListingCard },
  setup() {
    return { favState, authState, recentState, recentlyViewed }
  },
  computed: {
    featuredListings() {
      return this.listings.filter(l => l.isFeatured).slice(0, 3)
    },
    featuredAdventures() {
      const fav = this.adventures.filter(a => a.isFeatured)
      return (fav.length ? fav : this.adventures).slice(0, 4)
    },
    featuredGastronomy() {
      // ФИКСЕН РЕД на ресторани од Крива Паланка
      const order = ['воденица', 'mint', 'осоговец', 'борче']
      const result = []
      for (const keyword of order) {
        const found = this.gastronomies.find(g => {
          const title = (g.title || '').toLowerCase()
          const id = (g.id || '').toLowerCase()
          const loc = (g.location || '').toLowerCase()
          const matches = title.includes(keyword) || id.includes(keyword)
          if (!matches) return false
          if (keyword === 'воденица') {
            return loc.includes('палан') || loc.includes('palan') ||
                   title.includes('крива') || id.includes('kriva')
          }
          return true
        })
        if (found && !result.includes(found)) result.push(found)
      }
      return result
    }
  },
  data() {
    return {
      listings: [],
      adventures: [],
      gastronomies: [],
      loadingListings: true,
      loadingAdventures: true,
      loadingGastro: true,
      isLoadingMore: { listings: false, adventures: false, gastronomies: false },
      pollInterval: null
    }
  },
  methods: {
    categoryImage(type) {
      const images = {
        listing: 'https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=900&q=80',
        adventure: 'https://images.unsplash.com/photo-1551632811-561732d1e306?auto=format&fit=crop&w=900&q=80',
        gastronomy: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=900&q=80'
      }
      return images[type] || ''
    },
    async fetchAll() {
      const tasks = []

      tasks.push(
        fetch('http://localhost:3000/api/listings').then(r => r.json()).then(d => {
          this.listings = d.listings || []
          this.isLoadingMore.listings = !!d.isLoading  // 🆕 за прогресивно
          this.loadingListings = false
        }).catch(() => { this.loadingListings = false })
      )

      tasks.push(
        fetch('http://localhost:3000/api/adventures').then(r => r.json()).then(d => {
          this.adventures = d.adventures || []
          this.isLoadingMore.adventures = !!d.isLoading
          this.loadingAdventures = false
        }).catch(() => { this.loadingAdventures = false })
      )

      tasks.push(
        fetch('http://localhost:3000/api/gastronomies').then(r => r.json()).then(d => {
          this.gastronomies = d.gastronomies || []
          this.isLoadingMore.gastronomies = !!d.isLoading
          this.loadingGastro = false
        }).catch(() => { this.loadingGastro = false })
      )

      await Promise.all(tasks)
    },
    isFav(type, id) {
      return favorites.isFavorite(type, id)
    },
    typeLabel(type) {
      if (type === 'listing') return '🏡 Сместување'
      if (type === 'adventure') return '🎢 Авантура'
      if (type === 'gastronomy') return '🍽️ Ресторан'
      return ''
    },
    relativeTime(iso) {
      try {
        const then = new Date(iso).getTime()
        const diff = Date.now() - then
        const mins = Math.floor(diff / 60000)
        if (mins < 1) return 'Сега'
        if (mins < 60) return `пред ${mins} мин`
        const hrs = Math.floor(mins / 60)
        if (hrs < 24) return `пред ${hrs} ч`
        const days = Math.floor(hrs / 24)
        if (days < 7) return `пред ${days} дена`
        return new Date(iso).toLocaleDateString('mk-MK')
      } catch { return '' }
    },
    removeRecent(item) {
      recentlyViewed.remove(item.type, item.id)
    },
    async toggleFav(type, item) {
      if (!authState.isLoggedIn) {
        this.$router.push(`/login?redirect=${encodeURIComponent(this.$route.fullPath)}&reason=favorite`)
        return
      }
      try {
        await favorites.toggle(type, item.id, {
          title: item.title,
          image: item.image,
          location: item.location,
          price: item.price
        })
      } catch (e) { /* ignore */ }
    },
    needsMorePolling() {
      // Полл сè додека backend се вчитува или фиксните featured ресторани не се појавиле
      if (this.isLoadingMore.listings || this.isLoadingMore.adventures || this.isLoadingMore.gastronomies) return true
      // Провери дали ги имаме featured ресторани (Воденица, Mint, Осоговец, Борче)
      const haveAllFeatured = this.featuredGastronomy.length >= 4
      if (!haveAllFeatured && this.gastronomies.length > 0) return true
      return false
    }
  },
  async mounted() {
    await this.fetchAll()
    // Полл секои 3 сек дури backend се вчитува или featured фиксните не се пристигнати
    this.pollInterval = setInterval(async () => {
      if (this.needsMorePolling()) {
        await this.fetchAll()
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
.hero {
  position: relative;
  color: white;
  text-align: center;
  padding: 14rem 2rem;
  width: 100%;
  min-height: 90vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  background: #1a2733;
}
.svg-defs { position: absolute; width: 0; height: 0; }
.hero-bg {
  position: absolute; inset: 0;
  background: url('/makedonija-turizam.jpg') center center / cover no-repeat;
  filter: url(#sharpen);
  -webkit-filter: url(#sharpen);
  z-index: 0;
  image-rendering: -webkit-optimize-contrast;
  image-rendering: crisp-edges;
  transform: translateZ(0);
  will-change: transform;
}
.hero::before {
  content: ''; position: absolute; inset: 0;
  background: linear-gradient(180deg,
    rgba(20,30,40,0.15) 0%,
    rgba(20,30,40,0.20) 40%,
    rgba(20,30,40,0.55) 100%);
  z-index: 0;
  pointer-events: none;
}
.hero-content { max-width: 800px; position: relative; z-index: 1; }
.hero h1 {
  font-size: 5rem;
  margin-bottom: 1.5rem;
  font-weight: 800;
  text-shadow: 0 4px 24px rgba(0,0,0,0.85), 0 2px 6px rgba(0,0,0,0.6);
  font-family: 'Georgia', serif;
  letter-spacing: 1px;
  line-height: 1.1;
}
.hero-dot { color: var(--c-accent-light); font-weight: 600; }
.tagline-1 {
  font-size: 1.6rem;
  margin-bottom: 0.4rem;
  text-shadow: 0 2px 12px rgba(0,0,0,0.8), 0 1px 4px rgba(0,0,0,0.6);
  font-weight: 500;
  letter-spacing: 0.5px;
}
.tagline-2 {
  font-size: 1.3rem;
  margin-bottom: 2.5rem;
  text-shadow: 0 2px 10px rgba(0,0,0,0.75), 0 1px 4px rgba(0,0,0,0.5);
  opacity: 0.95;
  font-style: italic;
}
.btn-hero {
  background: var(--c-accent);
  color: white;
  padding: 1.1rem 2.6rem;
  border-radius: 30px;
  text-decoration: none;
  font-size: 1.15rem;
  font-weight: 700;
  box-shadow: 0 4px 18px rgba(13,148,136,0.45);
  transition: all 0.2s;
  display: inline-block;
}
.btn-hero:hover {
  background: var(--c-accent-dark);
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(13,148,136,0.55);
}

/* Секции */
.container {
  width: 100%;
  padding: 4rem 8%;
  background: var(--c-bg);
}
.container.alt-bg { background: var(--c-bg-soft); }

.section-header {
  text-align: center;
  margin-bottom: 2.5rem;
  padding-bottom: 1.5rem;
  position: relative;
}
.section-header::after {
  content: '';
  position: absolute;
  bottom: 0; left: 50%;
  transform: translateX(-50%);
  width: 80px; height: 3px;
  background: var(--c-accent);
  border-radius: 3px;
}
.section-title {
  font-size: 2.2rem;
  margin-bottom: 0.6rem;
  color: var(--c-primary);
  font-family: 'Georgia', serif;
  font-weight: 700;
  letter-spacing: 0.5px;
}
.section-sub {
  color: var(--c-text-muted);
  font-size: 1.05rem;
  font-style: italic;
}
.grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1.5rem;
}
.loading { text-align: center; font-size: 1.1rem; color: var(--c-text-muted); padding: 2rem; }

/* ── Категории ── */
.categories-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1.5rem;
}
.cat-card {
  position: relative;
  height: 320px;
  border-radius: 16px;
  overflow: hidden;
  text-decoration: none;
  color: white;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  align-items: center;
  padding: 2rem;
  box-shadow: var(--shadow-md);
  transition: transform 0.3s, box-shadow 0.3s;
}
.cat-card:hover {
  transform: translateY(-6px);
  box-shadow: var(--shadow-lg);
}
.cat-img {
  position: absolute;
  inset: 0;
  background-size: cover;
  background-position: center;
  transition: transform 0.5s;
}
.cat-card:hover .cat-img { transform: scale(1.08); }
.cat-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg,
    rgba(20,30,40,0.2) 0%,
    rgba(20,30,40,0.45) 60%,
    rgba(20,30,40,0.85) 100%);
}
.cat-content {
  position: relative;
  z-index: 1;
  text-align: center;
}
.cat-icon { font-size: 3rem; display: block; margin-bottom: 0.5rem; }
.cat-title {
  font-size: 1.6rem;
  font-weight: 800;
  letter-spacing: 2px;
  margin: 0 0 1rem;
  font-family: 'Georgia', serif;
  text-shadow: 0 2px 12px rgba(0,0,0,0.5);
}
.cat-btn {
  display: inline-block;
  background: rgba(255,255,255,0.2);
  border: 1.5px solid rgba(255,255,255,0.5);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
  padding: 0.5rem 1.2rem;
  border-radius: 25px;
  font-size: 0.85rem;
  font-weight: 600;
  transition: all 0.2s;
}
.cat-card:hover .cat-btn {
  background: var(--c-accent);
  border-color: var(--c-accent);
}

/* ── 👀 Recently Viewed scroller ── */
.recent-container {
  background: linear-gradient(180deg, var(--c-bg-soft), var(--c-bg));
}
.recent-scroller {
  display: flex;
  gap: 1rem;
  overflow-x: auto;
  padding: 0.5rem 0.2rem 1.5rem;
  scroll-behavior: smooth;
  scrollbar-width: thin;
  scrollbar-color: var(--c-primary-light) var(--c-bg-soft);
}
.recent-scroller::-webkit-scrollbar { height: 8px; }
.recent-scroller::-webkit-scrollbar-track { background: var(--c-bg-soft); border-radius: 4px; }
.recent-scroller::-webkit-scrollbar-thumb { background: var(--c-primary-light); border-radius: 4px; }
.recent-card {
  flex: 0 0 240px;
  background: var(--c-card);
  border: 1px solid var(--c-border);
  border-radius: 12px;
  overflow: hidden;
  box-shadow: var(--shadow-sm);
  text-decoration: none;
  color: inherit;
  transition: transform 0.2s, box-shadow 0.2s;
  display: flex;
  flex-direction: column;
}
.recent-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-md);
  border-color: var(--c-primary-light);
}
.rc-img-wrap {
  position: relative;
  width: 100%;
  height: 140px;
  overflow: hidden;
}
.rc-img-wrap img {
  width: 100%; height: 100%;
  object-fit: cover;
  transition: transform 0.3s;
}
.recent-card:hover .rc-img-wrap img { transform: scale(1.05); }
.rc-img-placeholder {
  width: 100%; height: 100%;
  background: var(--c-bg-soft);
  display: flex; align-items: center; justify-content: center;
  font-size: 2rem; color: var(--c-text-light);
}
.rc-type-badge {
  position: absolute;
  top: 8px; left: 8px;
  font-size: 0.7rem;
  font-weight: 700;
  padding: 0.25rem 0.55rem;
  border-radius: 12px;
  color: white;
  letter-spacing: 0.3px;
}
.rc-type-badge.tp-listing { background: linear-gradient(135deg, var(--c-primary), var(--c-primary-dark)); }
.rc-type-badge.tp-adventure { background: linear-gradient(135deg, #f0b542, #c08820); color: #4a3500; }
.rc-type-badge.tp-gastronomy { background: linear-gradient(135deg, var(--c-accent), var(--c-accent-dark)); }
.rc-remove {
  position: absolute;
  top: 8px; right: 8px;
  width: 26px; height: 26px;
  border-radius: 50%;
  background: rgba(0,0,0,0.55);
  color: white;
  border: none;
  cursor: pointer;
  font-size: 0.85rem;
  display: flex; align-items: center; justify-content: center;
  opacity: 0;
  transition: opacity 0.2s, background 0.2s;
}
.recent-card:hover .rc-remove { opacity: 1; }
.rc-remove:hover { background: #c44; }
.rc-body { padding: 0.8rem 0.9rem; flex: 1; display: flex; flex-direction: column; }
.rc-title {
  font-size: 0.92rem;
  margin: 0 0 0.4rem;
  color: var(--c-primary);
  font-weight: 700;
  line-height: 1.3;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.rc-loc {
  margin: 0 0 0.35rem;
  font-size: 0.78rem;
  color: var(--c-text-muted);
  font-weight: 500;
}
.rc-time {
  margin: auto 0 0;
  font-size: 0.72rem;
  color: var(--c-text-light);
  font-style: italic;
}

/* ── Mini картички (за авантури/гастро) ── */
.grid:has(.mini-card),
.grid {
  align-items: stretch;
}
.mini-card {
  background: var(--c-card);
  border: 1px solid var(--c-border);
  border-radius: 12px;
  overflow: hidden;
  box-shadow: var(--shadow-sm);
  text-decoration: none;
  color: inherit;
  transition: transform 0.2s, box-shadow 0.2s;
  display: flex;
  flex-direction: column;
  position: relative;
}

/* Heart / Favorite button */
.mini-card .fav-btn {
  position: absolute;
  top: 10px;
  right: 10px;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: rgba(255,255,255,0.95);
  border: none;
  color: #555;
  font-size: 1.25rem;
  cursor: pointer;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 8px rgba(0,0,0,0.2);
  transition: transform 0.15s, background 0.15s, color 0.15s;
  line-height: 1;
}
.mini-card .fav-btn:hover {
  transform: scale(1.12);
  color: var(--c-accent);
}
.mini-card .fav-btn.active {
  background: var(--c-accent);
  color: white;
  box-shadow: 0 3px 10px rgba(13,148,136,0.5);
}
.mini-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-lg);
  border-color: var(--c-primary-light);
}
.mini-card img {
  width: 100%;
  height: 200px;
  object-fit: cover;
  transition: transform 0.4s;
}
.mini-card:hover img { transform: scale(1.05); }
.mini-body {
  padding: 1rem 1.1rem 1.2rem;
}
.mini-loc {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  margin: 0 0 0.7rem;
  padding: 0.3rem 0.7rem 0.3rem 0.55rem;
  background: linear-gradient(135deg, var(--c-bg-soft), rgba(13,148,136,0.08));
  border: 1px solid var(--c-border);
  border-radius: 20px;
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--c-primary);
  width: fit-content;
  transition: all 0.2s;
}
.mini-card:hover .mini-loc {
  background: linear-gradient(135deg, rgba(13,148,136,0.15), rgba(44,95,124,0.1));
  border-color: var(--c-accent);
}
.mini-loc .loc-icon {
  font-size: 0.9rem;
  color: var(--c-accent);
  line-height: 1;
}
.mini-loc .loc-text {
  text-transform: uppercase;
  font-size: 0.72rem;
  letter-spacing: 0.6px;
}
.mini-card h3 {
  font-size: 1rem;
  color: var(--c-primary);
  font-weight: 700;
  margin: 0;
  line-height: 1.35;
}

/* 4 во ред за авантури/гастро */
.grid-4 {
  grid-template-columns: repeat(4, 1fr) !important;
  gap: 1.2rem;
}
.grid-4 .mini-card img { height: 170px; }
.grid-4 .mini-body { padding: 0.85rem 0.95rem 1rem; }
.grid-4 .mini-card h3 { font-size: 0.95rem; }
.grid-4 .mini-loc { font-size: 0.78rem; }

@media (max-width: 1100px) {
  .container { padding: 3rem 5%; }
  .categories-grid,
  .grid { grid-template-columns: repeat(2, 1fr); }
  .grid-4 { grid-template-columns: repeat(2, 1fr) !important; }
}
@media (max-width: 700px) {
  .hero h1 { font-size: 2.8rem; }
  .tagline-1 { font-size: 1.2rem; }
  .tagline-2 { font-size: 1rem; }
  .container { padding: 2.5rem 4%; }
  .section-title { font-size: 1.6rem; }
  .categories-grid,
  .grid { grid-template-columns: 1fr; }
  .grid-4 { grid-template-columns: 1fr !important; }
  .cat-card { height: 240px; }
  .cat-title { font-size: 1.3rem; }
}
</style>
