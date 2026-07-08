<template>
  <div class="app">
    <nav class="navbar">
      <RouterLink to="/" class="logo">
        <img src="/finallogo.png" alt="Шетај.мк" class="logo-img" />
      </RouterLink>
      <div class="nav-links">
        <RouterLink to="/">{{ $t('nav.home') }}</RouterLink>
        <RouterLink to="/listings">{{ $t('nav.listings') }}</RouterLink>
        <RouterLink to="/adventures">{{ $t('nav.adventures') }}</RouterLink>
        <RouterLink to="/gastronomy">{{ $t('nav.gastronomy') }}</RouterLink>
        <RouterLink to="/map" class="nav-map">🗺️ Мапа</RouterLink>
        <RouterLink to="/about">{{ $t('nav.about') }}</RouterLink>
        <RouterLink
          v-if="authState.isLoggedIn && authState.isHost"
          to="/add"
          class="btn-add"
        >{{ $t('nav.add') }}</RouterLink>

        <!-- 🌓 Dark Mode toggle -->
        <button
          class="theme-toggle"
          @click="toggleTheme"
          :title="themeState.theme === 'dark' ? 'Светол режим' : 'Темен режим'"
        >
          <span class="tt-icon">{{ themeState.theme === 'dark' ? '☀️' : '🌙' }}</span>
        </button>

        <!-- Language switcher — ИСКОМЕНТИРАН (може повторно да се вклучи кога ќе се сака)
        <div class="lang-switcher">
          <button
            @click="$setLang('mk')"
            class="lang-btn"
            :class="{ active: $lang.lang === 'mk' }"
            title="Македонски"
          >MK</button>
          <button
            @click="$setLang('en')"
            class="lang-btn"
            :class="{ active: $lang.lang === 'en' }"
            title="English"
          >EN</button>
        </div>
        -->


        <!-- Auth -->
        <template v-if="!authState.isLoggedIn">
          <RouterLink to="/login" class="btn-login">{{ $t('nav.login') }}</RouterLink>
        </template>
        <template v-else>
          <div class="user-menu" @click="userMenuOpen = !userMenuOpen" v-click-outside="closeUserMenu">
            <div class="user-avatar" :class="{ admin: authState.isAdmin }">
              {{ userInitials }}
            </div>
            <div v-if="userMenuOpen" class="user-dropdown" @click.stop>
              <div class="dropdown-header">
                <div class="dd-name">{{ authState.user.name }}</div>
                <div class="dd-email">{{ authState.user.email }}</div>
                <span v-if="authState.isAdmin" class="dd-role admin">👑 Администратор</span>
                <span v-else-if="authState.isHost" class="dd-role host">🏠 Домаќин</span>
                <span v-else class="dd-role guest">🧳 Гостин</span>
              </div>
              <RouterLink to="/profile" @click="userMenuOpen = false" class="dropdown-btn link">
                <span class="db-icon">👤</span>
                <span class="db-text">Мој профил</span>
              </RouterLink>
              <button @click="doLogout" class="dropdown-btn">
                <span class="db-icon">🚪</span>
                <span class="db-text">Одјави се</span>
              </button>
            </div>
          </div>
        </template>
      </div>
    </nav>

    <main class="page-content">
      <RouterView />
    </main>

    <!-- Footer -->
    <footer class="footer">

      <!-- CTA Section на врвот -->
      <div class="footer-cta">
        <div class="cta-content">
          <div class="cta-text">
            <h2>{{ $t('footer.ctaTitle') }}</h2>
            <p>{{ $t('footer.ctaSub') }}</p>
          </div>
          <RouterLink to="/listings" class="cta-btn">
            {{ $t('footer.ctaBtn') }}
          </RouterLink>
        </div>
      </div>

      <!-- Stats traka со count-up анимација -->
      <div class="footer-stats" ref="statsBar">
        <div class="stat">
          <span class="stat-num">{{ formatStat(displayed.listings, stats.listings) }}</span>
          <span class="stat-label">{{ $t('footer.stats.listings') }}</span>
        </div>
        <div class="stat-sep"></div>
        <div class="stat">
          <span class="stat-num">{{ formatStat(displayed.adventures, stats.adventures) }}</span>
          <span class="stat-label">{{ $t('footer.stats.adventures') }}</span>
        </div>
        <div class="stat-sep"></div>
        <div class="stat">
          <span class="stat-num">{{ formatStat(displayed.gastronomies, stats.gastronomies) }}</span>
          <span class="stat-label">{{ $t('footer.stats.restaurants') }}</span>
        </div>
        <div class="stat-sep"></div>
        <div class="stat">
          <span class="stat-num">{{ formatStat(displayed.locations, stats.locations) }}</span>
          <span class="stat-label">{{ $t('footer.stats.destinations') }}</span>
        </div>
      </div>

      <div class="footer-inner">
        <div class="footer-grid">

          <!-- Brand колона -->
          <div class="footer-col col-brand">
            <div class="footer-logo">
              <img src="/finallogo.png" alt="Шетај.мк" class="footer-logo-img" />
            </div>
            <p class="footer-tagline" v-html="$t('footer.tagline')"></p>
            <div class="footer-quote">{{ $t('footer.quote') }}</div>
          </div>

          <!-- Истражи линкови -->
          <div class="footer-col">
            <h4>{{ $t('footer.exploreTitle') }}</h4>
            <ul>
              <li><RouterLink to="/"><span class="link-arrow">→</span> {{ $t('nav.home') }}</RouterLink></li>
              <li><RouterLink to="/listings"><span class="link-arrow">→</span> {{ $t('nav.listings') }}</RouterLink></li>
              <li><RouterLink to="/adventures"><span class="link-arrow">→</span> {{ $t('nav.adventures') }}</RouterLink></li>
              <li><RouterLink to="/gastronomy"><span class="link-arrow">→</span> {{ $t('nav.gastronomy') }}</RouterLink></li>
              <li><RouterLink to="/about"><span class="link-arrow">→</span> {{ $t('nav.about') }}</RouterLink></li>
            </ul>
          </div>

          <!-- Популарни региони -->
          <div class="footer-col">
            <h4>{{ $t('footer.regionsTitle') }}</h4>
            <div class="regions-tags">
              <span class="region-tag">Берово</span>
              <span class="region-tag">Охрид</span>
              <span class="region-tag">Крушево</span>
              <span class="region-tag">Маврово</span>
              <span class="region-tag">Крива Паланка</span>
              <span class="region-tag">Пехчево</span>
              <span class="region-tag">Битола</span>
              <span class="region-tag">Дојран</span>
            </div>
          </div>

          <!-- Контакт -->
          <div class="footer-col">
            <h4>{{ $t('footer.contactTitle') }}</h4>
            <a href="mailto:contact@setaj.mk" class="contact-card">
              <span class="cc-icon">📧</span>
              <div>
                <div class="cc-label">E-mail</div>
                <div class="cc-value">contact@setaj.mk</div>
              </div>
            </a>
            <a href="tel:+38970000000" class="contact-card">
              <span class="cc-icon">📞</span>
              <div>
                <div class="cc-label">Телефон</div>
                <div class="cc-value">+389 70 000 000</div>
              </div>
            </a>
            <div class="contact-card no-link">
              <span class="cc-icon">📍</span>
              <div>
                <div class="cc-label">Адреса</div>
                <div class="cc-value">Скопје, Македонија</div>
              </div>
            </div>
          </div>
        </div>

        <div class="footer-bottom">
          <p>© {{ currentYear }} Шетај.мк</p>
        </div>
      </div>
    </footer>
  </div>
</template>

<script>
import { auth, authState } from './stores/auth'
import { favorites } from './stores/favorites'
import { theme, themeState } from './stores/theme'

// ФИКСНИ цели бројки за анимација (Шетај.мк брендирани статистики)
const TARGETS = {
  listings: 1600,
  adventures: 400,
  gastronomies: 600,
  locations: 80
}

export default {
  directives: {
    'click-outside': {
      mounted(el, binding) {
        el._clickOutside = (e) => {
          if (!el.contains(e.target)) binding.value()
        }
        document.addEventListener('click', el._clickOutside)
      },
      unmounted(el) {
        document.removeEventListener('click', el._clickOutside)
      }
    }
  },
  data() {
    return {
      authState,
      themeState,
      userMenuOpen: false,
      stats: TARGETS,
      displayed: { listings: 0, adventures: 0, gastronomies: 0, locations: 0 },
      animated: false,
      observer: null
    }
  },
  computed: {
    currentYear() { return new Date().getFullYear() },
    userInitials() {
      const name = this.authState.user?.name || this.authState.user?.username || '?'
      return name.trim().split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase()
    }
  },
  methods: {
    formatStat(displayedVal) {
      return Math.floor(displayedVal) + '+'
    },

    // Smooth count-up — 1.3s со easeOutQuart
    runAnimation() {
      const startTime = performance.now()
      const duration = 1300
      const easeOut = t => 1 - Math.pow(1 - t, 4)

      const step = (now) => {
        const progress = Math.min((now - startTime) / duration, 1)
        const eased = easeOut(progress)

        this.displayed.listings    = TARGETS.listings    * eased
        this.displayed.adventures  = TARGETS.adventures  * eased
        this.displayed.gastronomies= TARGETS.gastronomies* eased
        this.displayed.locations   = TARGETS.locations   * eased

        if (progress < 1) {
          requestAnimationFrame(step)
        } else {
          // Финални точни вредности
          this.displayed = { ...TARGETS }
        }
      }
      requestAnimationFrame(step)
    },

    tryStartAnimation() {
      if (this.animated) return
      this.animated = true
      this.runAnimation()
    },
    closeUserMenu() { this.userMenuOpen = false },
    toggleTheme() { theme.toggle() },
    async doLogout() {
      await auth.logout()
      favorites.clearLocal()
      this.userMenuOpen = false
      this.$router.push('/')
    }
  },
  mounted() {
    // Валидирај постоечки auth token (ако backend е рестартиран → одјави)
    auth.validate().then(() => {
      // По валидација, вчитај омилени
      favorites.load()
    })

    // IntersectionObserver — стартува анимацијата кога stats бар е НАВИСТИНА видлив
    this.$nextTick(() => {
      if (this.$refs.statsBar && 'IntersectionObserver' in window) {
        this.observer = new IntersectionObserver((entries) => {
          if (entries[0].isIntersecting) {
            this.tryStartAnimation()
          }
        }, {
          threshold: 0.8,                 // 80% од барот треба да е видливо
          rootMargin: '0px 0px -50px 0px' // Чека да биде 50px над дното на view
        })
        this.observer.observe(this.$refs.statsBar)
      } else {
        // Fallback на scroll за стари browsers
        const checkScroll = () => {
          if (!this.$refs.statsBar) return
          const rect = this.$refs.statsBar.getBoundingClientRect()
          if (rect.top < window.innerHeight - 100) {
            this.tryStartAnimation()
            window.removeEventListener('scroll', checkScroll)
          }
        }
        window.addEventListener('scroll', checkScroll)
      }
    })
  },
  beforeUnmount() {
    if (this.observer) this.observer.disconnect()
  }
}
</script>

<style>
/* ── Глобална палета: модерни сини + корал акценти ── */
:root {
  --c-primary: #2c5f7c;        /* Длабока океанска сина */
  --c-primary-dark: #1a4561;
  --c-primary-light: #4a8baa;

  --c-accent: #0d9488;          /* Свежа емералд/тиркизна */
  --c-accent-dark: #0f766e;
  --c-accent-light: #2dd4bf;

  --c-gold: #f0b542;            /* Сончев жолт за badges */

  --c-bg: #f7fafc;              /* Чиста ладна позадина */
  --c-bg-soft: #edf2f7;         /* Помека сива-сина */
  --c-card: #ffffff;            /* Чисто бело */

  --c-text: #1a2733;            /* Многу темна навy */
  --c-text-muted: #5a6b7a;      /* Средна сива-сина */
  --c-text-light: #8a96a3;      /* Светла сива */

  --c-border: #dde3eb;          /* Светла сива граница */
  --c-border-dark: #b8c2cf;

  --shadow-sm: 0 2px 6px rgba(26,39,51,0.06);
  --shadow-md: 0 4px 14px rgba(26,39,51,0.10);
  --shadow-lg: 0 10px 30px rgba(26,39,51,0.15);
}

/* ── 🌙 Dark Mode палета ── */
html[data-theme="dark"] {
  --c-primary: #4a8baa;
  --c-primary-dark: #2c5f7c;
  --c-primary-light: #6ea3c0;

  --c-accent: #14b8a6;
  --c-accent-dark: #0d9488;
  --c-accent-light: #5eead4;

  --c-gold: #f5c560;

  --c-bg: #0f172a;              /* Многу темна навy позадина */
  --c-bg-soft: #1e293b;
  --c-card: #1e293b;            /* Темни картички */

  --c-text: #e5edf5;            /* Светол текст */
  --c-text-muted: #94a3b8;
  --c-text-light: #64748b;

  --c-border: #334155;
  --c-border-dark: #475569;

  --shadow-sm: 0 2px 6px rgba(0,0,0,0.35);
  --shadow-md: 0 4px 14px rgba(0,0,0,0.5);
  --shadow-lg: 0 10px 30px rgba(0,0,0,0.65);
}
/* Картички и инпути во dark mode */
html[data-theme="dark"] input,
html[data-theme="dark"] textarea,
html[data-theme="dark"] select {
  background: #0f172a !important;
  color: var(--c-text) !important;
  border-color: var(--c-border) !important;
}
html[data-theme="dark"] input::placeholder,
html[data-theme="dark"] textarea::placeholder {
  color: var(--c-text-light) !important;
}
/* Smooth transition при тогл */
body, .navbar, .footer, input, textarea, select, button {
  transition: background-color 0.25s, color 0.25s, border-color 0.25s;
}

* { margin: 0; padding: 0; box-sizing: border-box; }
html, body {
  width: 100%;
  min-height: 100vh;
}
body {
  font-family: 'Segoe UI', sans-serif;
  background: var(--c-bg);
  color: var(--c-text);
}

.app {
  width: 100%;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}
.page-content { flex: 1; }

/* ── Навигација ── */
.navbar {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.5rem 3rem;
  background: linear-gradient(135deg, var(--c-primary), var(--c-primary-dark));
  color: white;
  box-shadow: var(--shadow-md);
  position: sticky;
  top: 0;
  z-index: 100;
}

.logo {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: white;
  text-decoration: none;
  transition: transform 0.2s;
  height: 100%;
}
.logo:hover { transform: translateY(-1px); }

.logo-icon { font-size: 1.8rem; line-height: 1; }
.logo-img {
  height: 150px;
  width: auto;
  display: block;
  object-fit: contain;
  margin: -42px 0 -58px 0;
  vertical-align: middle;
}
.logo-text {
  font-size: 1.8rem;
  font-weight: 800;
  font-family: 'Georgia', 'Times New Roman', serif;
  letter-spacing: 0.5px;
}
.logo-dot {
  color: var(--c-accent-light);
  font-weight: 600;
}

.nav-links {
  display: flex;
  align-items: center;
  gap: 0.3rem;
}
.nav-links a {
  color: white;
  text-decoration: none;
  margin-left: 0.3rem;
  font-size: 1rem;
  padding: 0.55rem 1.1rem;
  border-radius: 8px;
  transition: background 0.2s;
}
.nav-links a:hover { background: rgba(255,255,255,0.15); }
.nav-links a.router-link-exact-active:not(.btn-add) {
  background: rgba(255,255,255,0.22);
  font-weight: 600;
}

.btn-add {
  background: var(--c-accent) !important;
  color: white !important;
  margin-left: 0.8rem !important;
  font-weight: 600;
  padding: 0.55rem 1.2rem !important;
  box-shadow: 0 2px 10px rgba(13,148,136,0.35);
}
.btn-add:hover {
  background: var(--c-accent-dark) !important;
  box-shadow: 0 4px 14px rgba(13,148,136,0.45);
}

.btn-login {
  background: rgba(255,255,255,0.12) !important;
  border: 1.5px solid rgba(255,255,255,0.3);
  margin-left: 0.4rem !important;
}
.btn-login:hover { background: rgba(255,255,255,0.22) !important; }

/* 🗺️ Мапа линк */
.nav-map {
  background: rgba(255,255,255,0.1);
  border: 1px solid rgba(255,255,255,0.18);
  font-weight: 600;
}
.nav-map:hover { background: rgba(255,255,255,0.22) !important; }

/* 🌓 Theme toggle */
.theme-toggle {
  background: rgba(255,255,255,0.12);
  border: 1.5px solid rgba(255,255,255,0.3);
  color: white;
  width: 42px; height: 42px;
  border-radius: 50%;
  margin-left: 0.5rem;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 1.05rem;
  transition: all 0.2s;
  padding: 0;
  flex-shrink: 0;
}
.theme-toggle:hover {
  background: rgba(255,255,255,0.25);
  transform: translateY(-1px) rotate(15deg);
}
.tt-icon { line-height: 1; }

/* Language switcher */
.lang-switcher {
  display: flex;
  gap: 0.2rem;
  margin-left: 0.5rem;
  background: rgba(0,0,0,0.15);
  padding: 0.25rem;
  border-radius: 20px;
  border: 1px solid rgba(255,255,255,0.15);
}
.lang-btn {
  background: transparent;
  border: none;
  cursor: pointer;
  font-size: 0.82rem;
  font-weight: 700;
  color: white;
  padding: 0.35rem 0.7rem;
  border-radius: 14px;
  transition: all 0.2s;
  opacity: 0.55;
  line-height: 1;
  letter-spacing: 0.5px;
  font-family: 'Segoe UI', system-ui, sans-serif;
}
.lang-btn:hover { opacity: 1; }
.lang-btn.active {
  background: rgba(255,255,255,0.25);
  opacity: 1;
  box-shadow: 0 0 0 1px rgba(255,255,255,0.3) inset;
}

/* User dropdown menu */
.user-menu {
  position: relative;
  margin-left: 0.5rem;
  cursor: pointer;
}
.user-avatar {
  width: 42px;
  height: 42px;
  background: linear-gradient(135deg, var(--c-accent), var(--c-accent-dark));
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 0.95rem;
  border: 2px solid rgba(255,255,255,0.3);
  transition: all 0.2s;
}
.user-avatar.admin {
  background: linear-gradient(135deg, var(--c-gold), #e0a020);
  color: #4a3500;
}
.user-avatar:hover { transform: scale(1.05); }

.user-dropdown {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  background: white;
  border-radius: 12px;
  box-shadow: 0 8px 28px rgba(0,0,0,0.25);
  min-width: 240px;
  overflow: hidden;
  border: 1px solid var(--c-border);
}
.dropdown-header {
  padding: 1.2rem 1.2rem 1rem;
  border-bottom: 1px solid var(--c-border);
  background: var(--c-bg-soft);
}
.dd-name {
  font-weight: 700;
  color: var(--c-text);
  font-size: 1rem;
}
.dd-email {
  color: var(--c-text-muted);
  font-size: 0.82rem;
  margin-top: 0.2rem;
}
.dd-role {
  display: inline-block;
  margin-top: 0.6rem;
  padding: 0.25rem 0.7rem;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 700;
  background: var(--c-primary);
  color: white;
}
.dd-role.admin {
  background: linear-gradient(135deg, var(--c-gold), #e0a020);
  color: #4a3500;
}
.dd-role.host {
  background: linear-gradient(135deg, var(--c-accent), var(--c-accent-dark));
  color: white;
}
.dd-role.guest {
  background: linear-gradient(135deg, var(--c-primary), var(--c-primary-dark));
  color: white;
}
/* Dropdown items — користиме високи специфичности + !important
   за да го победиме „.nav-links a { color: white }" cascade-от */
.user-dropdown .dropdown-btn {
  display: flex !important;
  align-items: center !important;
  gap: 0.7rem !important;
  width: 100% !important;
  padding: 0.85rem 1.2rem !important;
  background: var(--c-card) !important;
  border: none !important;
  text-align: left !important;
  font-size: 0.95rem !important;
  color: var(--c-text) !important;
  cursor: pointer !important;
  transition: background 0.2s, color 0.2s !important;
  font-family: inherit !important;
  font-weight: 600 !important;
  margin: 0 !important;             /* овери .nav-links a margin-left */
  border-radius: 0 !important;
}
.user-dropdown .dropdown-btn:hover {
  background: var(--c-bg-soft) !important;
  color: var(--c-accent-dark) !important;
}
.user-dropdown .dropdown-btn.link {
  text-decoration: none !important;
  border-bottom: 1px solid var(--c-border) !important;
}
.user-dropdown .db-icon {
  font-size: 1.1rem;
  line-height: 1;
  width: 22px;
  display: inline-flex;
  justify-content: center;
  flex-shrink: 0;
  color: inherit;
}
.user-dropdown .db-text {
  flex: 1;
  color: inherit !important;
}

@media (max-width: 800px) {
  .navbar { flex-direction: column; padding: 1rem; gap: 0.7rem; }
  .logo-text { font-size: 1.5rem; }
  .nav-links { flex-wrap: wrap; justify-content: center; }
  .nav-links a { font-size: 0.9rem; padding: 0.4rem 0.8rem; }
}

/* ── Footer ── */
.footer {
  background: linear-gradient(135deg, var(--c-primary-dark), var(--c-primary));
  color: white;
  margin-top: 4rem;
  position: relative;
}
.footer::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, var(--c-accent), var(--c-gold), var(--c-accent));
}

/* CTA section на врвот */
.footer-cta {
  background:
    radial-gradient(circle at 20% 50%, rgba(240,181,66,0.25), transparent 50%),
    radial-gradient(circle at 80% 30%, rgba(13,148,136,0.4), transparent 50%),
    linear-gradient(135deg, #1a4561 0%, #2c5f7c 35%, #0f766e 70%, #14b8a6 100%);
  padding: 3rem 8%;
  position: relative;
  overflow: hidden;
}
.footer-cta::before {
  content: '';
  position: absolute;
  top: -60%;
  right: -10%;
  width: 500px;
  height: 500px;
  background: radial-gradient(circle, rgba(255,255,255,0.15), transparent 70%);
  pointer-events: none;
}
.footer-cta::after {
  content: '';
  position: absolute;
  bottom: -50%;
  left: -10%;
  width: 400px;
  height: 400px;
  background: radial-gradient(circle, rgba(240,181,66,0.2), transparent 70%);
  pointer-events: none;
}
.cta-content {
  max-width: 1400px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 2rem;
  flex-wrap: wrap;
  position: relative;
  z-index: 1;
}
.cta-text h2 {
  color: white;
  font-size: 1.7rem;
  margin: 0 0 0.3rem;
  font-family: 'Georgia', serif;
  font-weight: 700;
  text-shadow: 0 2px 8px rgba(0,0,0,0.2);
}
.cta-text p {
  color: rgba(255,255,255,0.95);
  margin: 0;
  font-size: 1rem;
  font-style: italic;
}
.cta-btn {
  background: white;
  color: var(--c-accent-dark);
  padding: 1rem 2rem;
  border-radius: 30px;
  font-weight: 700;
  text-decoration: none;
  font-size: 1rem;
  transition: all 0.2s;
  box-shadow: 0 4px 18px rgba(0,0,0,0.2);
  white-space: nowrap;
}
.cta-btn:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 24px rgba(0,0,0,0.3);
  background: var(--c-bg);
}

/* Stats traka */
.footer-stats {
  background: rgba(0,0,0,0.2);
  padding: 1.4rem 8%;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 2rem;
  flex-wrap: wrap;
  border-bottom: 1px solid rgba(255,255,255,0.1);
}
.stat {
  text-align: center;
}
.stat-num {
  display: block;
  font-size: 1.8rem;
  font-weight: 800;
  color: var(--c-accent-light);
  font-family: 'Georgia', serif;
  letter-spacing: -0.5px;
  line-height: 1;
}
.stat-label {
  font-size: 0.78rem;
  text-transform: uppercase;
  letter-spacing: 1.5px;
  opacity: 0.85;
  margin-top: 0.3rem;
  display: block;
}
.stat-sep {
  width: 1px;
  height: 35px;
  background: rgba(255,255,255,0.25);
}

.footer-inner {
  max-width: 1400px;
  margin: 0 auto;
  padding: 2.5rem 8% 1rem;
}

.footer-grid {
  display: grid;
  grid-template-columns: 1.6fr 0.9fr 1.4fr 1.3fr;  /* Региони: 1.4fr за полн наслов */
  gap: 2.2rem;
  margin-bottom: 1.8rem;
}

.footer-col h4 {
  color: var(--c-accent-light);
  font-size: 1.15rem;
  font-weight: 800;
  margin-bottom: 1.2rem;
  letter-spacing: -0.3px;
  font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
  white-space: nowrap;        /* Не дозволи прекршување на еден ред */
  overflow: hidden;
  text-overflow: ellipsis;
}

.footer-col ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.footer-col li {
  margin-bottom: 0.5rem;
  font-size: 0.92rem;
}

.footer-col a {
  color: rgba(255,255,255,0.85);
  text-decoration: none;
  transition: all 0.2s;
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
}
.footer-col a:hover {
  color: var(--c-accent-light);
  transform: translateX(3px);
}
.link-arrow {
  color: var(--c-accent-light);
  font-weight: 700;
  transition: transform 0.2s;
}

/* Brand колона */
.footer-logo {
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
  margin-bottom: 1rem;
}
.footer-logo-icon { font-size: 1.7rem; }
.footer-logo-img { height: 170px; width: auto; display: block; margin: -55px 0 -30px -25px; }
.footer-logo-text {
  font-size: 1.7rem;
  font-weight: 800;
  font-family: 'Georgia', serif;
  letter-spacing: 0.5px;
}
.footer-dot { color: var(--c-accent-light); }

.footer-tagline {
  color: rgba(255,255,255,0.85);
  line-height: 1.5;
  font-size: 0.92rem;
  font-weight: 500;
  margin-top: -1rem;
  margin-bottom: 1.2rem;
  font-family: 'Segoe UI', system-ui, sans-serif;
}

.footer-quote {
  position: relative;
  padding: 0.7rem 1rem;
  background: rgba(255,255,255,0.06);
  border-left: 3px solid var(--c-accent-light);
  border-radius: 0 8px 8px 0;
  font-size: 0.85rem;
  color: rgba(255,255,255,0.92);
  line-height: 1.4;
  font-weight: 500;
  font-family: 'Segoe UI', system-ui, sans-serif;
  white-space: nowrap;
}
.quote-mark {
  font-size: 1.3rem;
  color: var(--c-accent-light);
  font-weight: 700;
  font-family: 'Georgia', serif;
  vertical-align: middle;
}

/* Региони — tag chips */
.regions-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}
.region-tag {
  background: rgba(255,255,255,0.1);
  border: 1px solid rgba(255,255,255,0.2);
  padding: 0.35rem 0.8rem;
  border-radius: 15px;
  font-size: 0.82rem;
  color: rgba(255,255,255,0.9);
  transition: all 0.2s;
}
.region-tag:hover {
  background: var(--c-accent);
  border-color: var(--c-accent);
  cursor: default;
}

/* Контакт картички */
.contact-card {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  padding: 0.7rem 0.9rem;
  background: rgba(255,255,255,0.06);
  border: 1px solid rgba(255,255,255,0.12);
  border-radius: 10px;
  margin-bottom: 0.6rem;
  text-decoration: none;
  transition: all 0.2s;
}
.contact-card:not(.no-link):hover {
  background: rgba(255,255,255,0.12);
  border-color: var(--c-accent-light);
  transform: translateX(3px);
}
.cc-icon {
  font-size: 1.2rem;
  width: 36px; height: 36px;
  background: rgba(255,255,255,0.1);
  border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
}
.cc-label {
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.8px;
  opacity: 0.7;
}
.cc-value {
  color: white;
  font-size: 0.9rem;
  font-weight: 600;
  margin-top: 0.1rem;
}

/* Footer bottom */
.footer-bottom {
  text-align: center;
  padding-top: 1.5rem;
  border-top: 1px solid rgba(255,255,255,0.15);
  font-size: 0.85rem;
  color: rgba(255,255,255,0.7);
}

@media (max-width: 1000px) {
  .footer-grid { grid-template-columns: 1fr 1fr; gap: 2rem; }
  .footer-inner { padding: 2.5rem 5% 1.5rem; }
  .footer-cta, .footer-stats { padding-left: 5%; padding-right: 5%; }
  .cta-text h2 { font-size: 1.4rem; }
  .footer-stats { gap: 1.2rem; }
  .stat-num { font-size: 1.4rem; }
}
@media (max-width: 600px) {
  .footer-grid { grid-template-columns: 1fr; gap: 2rem; }
  .cta-content { flex-direction: column; text-align: center; }
  .footer-stats { flex-direction: column; gap: 0.8rem; }
  .stat-sep { width: 60px; height: 1px; }
}
</style>
