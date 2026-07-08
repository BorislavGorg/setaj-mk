<template>
  <div class="profile-page">
    <AuthRequired
      v-if="!authState.isLoggedIn"
      title="Профил недостапен"
      message="За да го видите вашиот профил, потребно е да се најавите."
    />

    <template v-else>
      <!-- Header -->
      <div class="profile-header">
        <div class="ph-inner">
          <div class="ph-avatar" :class="{ admin: authState.isAdmin }">
            {{ initials }}
          </div>
          <div class="ph-info">
            <h1>{{ authState.user.name }}</h1>
            <p class="ph-email">📧 {{ authState.user.email }}</p>
            <span class="ph-role" :class="roleClass">
              {{ roleLabel }}
            </span>
          </div>
        </div>
      </div>

      <div class="profile-content">

        <!-- Admin приказ — нема my-posts, наместо тоа stat info -->
        <div v-if="authState.isAdmin" class="admin-info-card">
          <h2>👑 Админ привилегии</h2>
          <p>Како администратор, имате моќ да:</p>
          <ul>
            <li>✏️ Уредувате <strong>сите</strong> постови (вклучувајќи скрепирани од kajak.mk)</li>
            <li>🗑️ Бришете <strong>сите</strong> постови</li>
            <li>📊 Гледате во footer-от вкупни статистики</li>
            <li>🛡️ Управувате со целата платформа</li>
          </ul>
          <div class="admin-actions">
            <RouterLink to="/listings" class="btn-pri">📋 Сместувања</RouterLink>
            <RouterLink to="/adventures" class="btn-pri">🎢 Авантури</RouterLink>
            <RouterLink to="/gastronomy" class="btn-pri">🍽️ Ресторани</RouterLink>
          </div>
        </div>

        <!-- ДОМАЌИН — со tab меу: Мои постови ⇄ Омилени -->
        <div v-else-if="authState.isHost">

          <!-- 🆕 Tab свич -->
          <div class="host-tabs">
            <button
              class="ht-tab"
              :class="{ active: hostTab === 'posts' }"
              @click="hostTab = 'posts'"
            >
              <span class="ht-icon">📝</span>
              <span class="ht-label">Мои постови</span>
              <span class="ht-count">{{ posts.total }}</span>
            </button>
            <button
              class="ht-tab"
              :class="{ active: hostTab === 'favorites' }"
              @click="hostTab = 'favorites'"
            >
              <span class="ht-icon">❤️</span>
              <span class="ht-label">Омилени</span>
              <span class="ht-count">{{ favState.items.length }}</span>
            </button>
          </div>

          <!-- ═══ ТАБ: МОИ ПОСТОВИ ═══ -->
          <div v-if="hostTab === 'posts'">
            <div class="stats-row">
              <div class="stat-card">
                <span class="sc-num">{{ posts.listings.length }}</span>
                <span class="sc-label">🏡 Сместувања</span>
              </div>
              <div class="stat-card">
                <span class="sc-num">{{ posts.adventures.length }}</span>
                <span class="sc-label">🎢 Авантури</span>
              </div>
              <div class="stat-card">
                <span class="sc-num">{{ posts.gastronomies.length }}</span>
                <span class="sc-label">🍽️ Ресторани</span>
              </div>
              <div class="stat-card total">
                <span class="sc-num">{{ posts.total }}</span>
                <span class="sc-label">📊 Вкупно</span>
              </div>
            </div>

            <div v-if="loading" class="loading">Се вчитува...</div>

            <div v-else-if="posts.total === 0" class="empty-state">
              <div class="empty-icon">📭</div>
              <h2>Сè уште немате додадено постови</h2>
              <p>Започнете со додавање на ваше првo сместување, авантура или ресторан!</p>
              <RouterLink to="/add" class="btn-cta">➕ Додај пост</RouterLink>
            </div>

            <div v-else>
              <!-- Сместувања -->
              <section v-if="posts.listings.length" class="my-section">
                <h2 class="my-heading">🏡 Мои Сместувања ({{ posts.listings.length }})</h2>
                <div class="my-grid">
                  <div v-for="p in posts.listings" :key="p.id" class="my-card">
                    <RouterLink :to="`/listing/${p.id}`" class="mc-link">
                      <img :src="p.image" :alt="p.title" />
                      <div class="mc-body">
                        <h3>{{ p.title }}</h3>
                        <p class="mc-loc" v-if="p.location">📍 {{ p.location }}</p>
                        <p class="mc-date">{{ formatDate(p.createdAt) }}</p>
                      </div>
                    </RouterLink>
                  </div>
                </div>
              </section>

              <!-- Авантури -->
              <section v-if="posts.adventures.length" class="my-section">
                <h2 class="my-heading">🎢 Мои Авантури ({{ posts.adventures.length }})</h2>
                <div class="my-grid">
                  <div v-for="p in posts.adventures" :key="p.id" class="my-card">
                    <RouterLink :to="`/adventure/${p.id}`" class="mc-link">
                      <img :src="p.image" :alt="p.title" />
                      <div class="mc-body">
                        <h3>{{ p.title }}</h3>
                        <p class="mc-loc" v-if="p.location">📍 {{ p.location }}</p>
                        <p class="mc-date">{{ formatDate(p.createdAt) }}</p>
                      </div>
                    </RouterLink>
                  </div>
                </div>
              </section>

              <!-- Гастрономија -->
              <section v-if="posts.gastronomies.length" class="my-section">
                <h2 class="my-heading">🍽️ Мои Ресторани ({{ posts.gastronomies.length }})</h2>
                <div class="my-grid">
                  <div v-for="p in posts.gastronomies" :key="p.id" class="my-card">
                    <RouterLink :to="`/gastronomy/${p.id}`" class="mc-link">
                      <img :src="p.image" :alt="p.title" />
                      <div class="mc-body">
                        <h3>{{ p.title }}</h3>
                        <p class="mc-loc" v-if="p.location">📍 {{ p.location }}</p>
                        <p class="mc-date">{{ formatDate(p.createdAt) }}</p>
                      </div>
                    </RouterLink>
                  </div>
                </div>
              </section>
            </div>
          </div>

          <!-- ═══ ТАБ: ОМИЛЕНИ ═══ -->
          <div v-else-if="hostTab === 'favorites'">
            <div class="stats-row">
              <div class="stat-card">
                <span class="sc-num">{{ favListings.length }}</span>
                <span class="sc-label">🏡 Сместувања</span>
              </div>
              <div class="stat-card">
                <span class="sc-num">{{ favAdventures.length }}</span>
                <span class="sc-label">🎢 Авантури</span>
              </div>
              <div class="stat-card">
                <span class="sc-num">{{ favGastro.length }}</span>
                <span class="sc-label">🍽️ Ресторани</span>
              </div>
              <div class="stat-card total">
                <span class="sc-num">{{ favState.items.length }}</span>
                <span class="sc-label">❤️ Омилени</span>
              </div>
            </div>

            <div v-if="favState.items.length === 0" class="empty-state">
              <div class="empty-icon">💔</div>
              <h2>Сè уште нема омилени</h2>
              <p>Кликнете на ♡ иконата на било која картичка за да ја додадете во омилени.</p>
              <RouterLink to="/listings" class="btn-cta">🏡 Разгледај сместувања</RouterLink>
            </div>

            <div v-else>
              <section v-if="favListings.length" class="my-section">
                <h2 class="my-heading">❤️ Омилени Сместувања ({{ favListings.length }})</h2>
                <div class="my-grid">
                  <div v-for="f in favListings" :key="f.id" class="my-card fav-card">
                    <RouterLink :to="`/listing/${f.id}`" class="mc-link">
                      <img :src="f.snapshot?.image" :alt="f.snapshot?.title" />
                      <div class="mc-body">
                        <h3>{{ f.snapshot?.title }}</h3>
                        <p class="mc-loc" v-if="f.snapshot?.location">
                          <span class="loc-icon">🧭</span>
                          <span class="loc-text">{{ f.snapshot.location }}</span>
                        </p>
                        <p class="mc-date">Зачуван: {{ formatDate(f.addedAt) }}</p>
                      </div>
                    </RouterLink>
                    <button class="remove-fav" @click="removeFavorite(f)" title="Тргни од омилени">✕</button>
                  </div>
                </div>
              </section>

              <section v-if="favAdventures.length" class="my-section">
                <h2 class="my-heading">❤️ Омилени Авантури ({{ favAdventures.length }})</h2>
                <div class="my-grid">
                  <div v-for="f in favAdventures" :key="f.id" class="my-card fav-card">
                    <RouterLink :to="`/adventure/${f.id}`" class="mc-link">
                      <img :src="f.snapshot?.image" :alt="f.snapshot?.title" />
                      <div class="mc-body">
                        <h3>{{ f.snapshot?.title }}</h3>
                        <p class="mc-loc" v-if="f.snapshot?.location">
                          <span class="loc-icon">🧭</span>
                          <span class="loc-text">{{ f.snapshot.location }}</span>
                        </p>
                        <p class="mc-date">Зачуван: {{ formatDate(f.addedAt) }}</p>
                      </div>
                    </RouterLink>
                    <button class="remove-fav" @click="removeFavorite(f)" title="Тргни од омилени">✕</button>
                  </div>
                </div>
              </section>

              <section v-if="favGastro.length" class="my-section">
                <h2 class="my-heading">❤️ Омилени Ресторани ({{ favGastro.length }})</h2>
                <div class="my-grid">
                  <div v-for="f in favGastro" :key="f.id" class="my-card fav-card">
                    <RouterLink :to="`/gastronomy/${f.id}`" class="mc-link">
                      <img :src="f.snapshot?.image" :alt="f.snapshot?.title" />
                      <div class="mc-body">
                        <h3>{{ f.snapshot?.title }}</h3>
                        <p class="mc-loc" v-if="f.snapshot?.location">
                          <span class="loc-icon">🧭</span>
                          <span class="loc-text">{{ f.snapshot.location }}</span>
                        </p>
                        <p class="mc-date">Зачуван: {{ formatDate(f.addedAt) }}</p>
                      </div>
                    </RouterLink>
                    <button class="remove-fav" @click="removeFavorite(f)" title="Тргни од омилени">✕</button>
                  </div>
                </div>
              </section>
            </div>
          </div>

        </div>

        <!-- ГОСТИН — омилени -->
        <div v-else>
          <div class="user-info-banner">
            <div class="uib-icon">🧳</div>
            <div class="uib-body">
              <h3>Гостин</h3>
              <p>Истражувајте ги најубавите рурални катчиња на Македонија и зачувајте ги омилените сместувања, авантури и ресторани со клик на ♡.</p>
            </div>
          </div>

          <div class="stats-row">
            <div class="stat-card">
              <span class="sc-num">{{ favListings.length }}</span>
              <span class="sc-label">🏡 Сместувања</span>
            </div>
            <div class="stat-card">
              <span class="sc-num">{{ favAdventures.length }}</span>
              <span class="sc-label">🎢 Авантури</span>
            </div>
            <div class="stat-card">
              <span class="sc-num">{{ favGastro.length }}</span>
              <span class="sc-label">🍽️ Ресторани</span>
            </div>
            <div class="stat-card total">
              <span class="sc-num">{{ favState.items.length }}</span>
              <span class="sc-label">❤️ Омилени</span>
            </div>
          </div>

          <div v-if="favState.items.length === 0" class="empty-state">
            <div class="empty-icon">💔</div>
            <h2>Сè уште нема омилени</h2>
            <p>Кликнете на ♡ иконата на било која картичка за да ја додадете во омилени.</p>
            <RouterLink to="/listings" class="btn-cta">🏡 Разгледај сместувања</RouterLink>
          </div>

          <div v-else>
            <section v-if="favListings.length" class="my-section">
              <h2 class="my-heading">❤️ Омилени Сместувања ({{ favListings.length }})</h2>
              <div class="my-grid">
                <div v-for="f in favListings" :key="f.id" class="my-card fav-card">
                  <RouterLink :to="`/listing/${f.id}`" class="mc-link">
                    <img :src="f.snapshot?.image" :alt="f.snapshot?.title" />
                    <div class="mc-body">
                      <h3>{{ f.snapshot?.title }}</h3>
                      <p class="mc-loc" v-if="f.snapshot?.location">
                        <span class="loc-icon">🧭</span>
                        <span class="loc-text">{{ f.snapshot.location }}</span>
                      </p>
                      <p class="mc-date">Зачуван: {{ formatDate(f.addedAt) }}</p>
                    </div>
                  </RouterLink>
                  <button class="remove-fav" @click="removeFavorite(f)" title="Тргни од омилени">✕</button>
                </div>
              </div>
            </section>

            <section v-if="favAdventures.length" class="my-section">
              <h2 class="my-heading">❤️ Омилени Авантури ({{ favAdventures.length }})</h2>
              <div class="my-grid">
                <div v-for="f in favAdventures" :key="f.id" class="my-card fav-card">
                  <RouterLink :to="`/adventure/${f.id}`" class="mc-link">
                    <img :src="f.snapshot?.image" :alt="f.snapshot?.title" />
                    <div class="mc-body">
                      <h3>{{ f.snapshot?.title }}</h3>
                      <p class="mc-loc" v-if="f.snapshot?.location">
                        <span class="loc-icon">🧭</span>
                        <span class="loc-text">{{ f.snapshot.location }}</span>
                      </p>
                      <p class="mc-date">Зачуван: {{ formatDate(f.addedAt) }}</p>
                    </div>
                  </RouterLink>
                  <button class="remove-fav" @click="removeFavorite(f)" title="Тргни од омилени">✕</button>
                </div>
              </div>
            </section>

            <section v-if="favGastro.length" class="my-section">
              <h2 class="my-heading">❤️ Омилени Ресторани ({{ favGastro.length }})</h2>
              <div class="my-grid">
                <div v-for="f in favGastro" :key="f.id" class="my-card fav-card">
                  <RouterLink :to="`/gastronomy/${f.id}`" class="mc-link">
                    <img :src="f.snapshot?.image" :alt="f.snapshot?.title" />
                    <div class="mc-body">
                      <h3>{{ f.snapshot?.title }}</h3>
                      <p class="mc-loc" v-if="f.snapshot?.location">
                        <span class="loc-icon">🧭</span>
                        <span class="loc-text">{{ f.snapshot.location }}</span>
                      </p>
                      <p class="mc-date">Зачуван: {{ formatDate(f.addedAt) }}</p>
                    </div>
                  </RouterLink>
                  <button class="remove-fav" @click="removeFavorite(f)" title="Тргни од омилени">✕</button>
                </div>
              </div>
            </section>
          </div>
        </div>

      </div>
    </template>
  </div>
</template>

<script>
import AuthRequired from '../components/AuthRequired.vue'
import { authState, auth } from '../stores/auth'
import { favorites, favState } from '../stores/favorites'

export default {
  name: 'ProfileView',
  components: { AuthRequired },
  data() {
    return {
      authState,
      favState,
      loading: true,
      hostTab: 'posts',  // 🆕 host може да преклопува: 'posts' | 'favorites'
      posts: { listings: [], adventures: [], gastronomies: [], total: 0 }
    }
  },
  computed: {
    initials() {
      const name = this.authState.user?.name || this.authState.user?.username || '?'
      return name.trim().split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase()
    },
    roleLabel() {
      if (this.authState.isAdmin) return '👑 Администратор'
      if (this.authState.isHost) return '🏠 Домаќин'
      return '🧳 Гостин'
    },
    roleClass() {
      if (this.authState.isAdmin) return 'admin'
      if (this.authState.isHost) return 'host'
      return ''
    },
    favListings() { return this.favState.items.filter(f => f.type === 'listing') },
    favAdventures() { return this.favState.items.filter(f => f.type === 'adventure') },
    favGastro() { return this.favState.items.filter(f => f.type === 'gastronomy') }
  },
  methods: {
    formatDate(d) {
      try {
        return new Date(d).toLocaleDateString('mk-MK', { day: '2-digit', month: '2-digit', year: 'numeric' })
      } catch { return '' }
    },
    async fetchPosts() {
      this.loading = true
      try {
        const res = await fetch('http://localhost:3000/api/profile/posts', {
          headers: { ...auth.authHeader() }
        })
        const data = await res.json()
        if (data.success) {
          this.posts = data
        }
      } catch (e) { /* ignore */ } finally {
        this.loading = false
      }
    },
    async removeFavorite(f) {
      await favorites.remove(f.type, f.id)
    }
  },
  mounted() {
    if (this.authState.isLoggedIn && this.authState.isHost && !this.authState.isAdmin) {
      this.fetchPosts()
    } else {
      this.loading = false
    }
    if (this.authState.isLoggedIn) {
      favorites.load()
    }
  }
}
</script>

<style scoped>
.profile-page { min-height: 100vh; background: var(--c-bg); }

/* Header */
.profile-header {
  background: linear-gradient(135deg, var(--c-primary), var(--c-primary-dark));
  padding: 3rem 8% 4rem;
  color: white;
}
.ph-inner {
  max-width: 1100px; margin: 0 auto;
  display: flex; align-items: center; gap: 1.5rem;
}
.ph-avatar {
  width: 110px; height: 110px;
  background: linear-gradient(135deg, var(--c-accent), var(--c-accent-dark));
  border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  font-size: 2.5rem;
  font-weight: 800;
  border: 4px solid rgba(255,255,255,0.3);
  flex-shrink: 0;
}
.ph-avatar.admin {
  background: linear-gradient(135deg, var(--c-gold), #e0a020);
  color: #4a3500;
}
.ph-info h1 { font-size: 2.2rem; margin: 0 0 0.4rem; font-family: 'Georgia', serif; }
.ph-email { color: rgba(255,255,255,0.9); margin: 0 0 0.6rem; font-size: 0.95rem; }
.ph-role {
  display: inline-block;
  padding: 0.35rem 0.9rem;
  background: rgba(255,255,255,0.2);
  border: 1px solid rgba(255,255,255,0.35);
  border-radius: 20px;
  font-size: 0.82rem;
  font-weight: 700;
  letter-spacing: 0.5px;
}
.ph-role.admin {
  background: linear-gradient(135deg, var(--c-gold), #e0a020);
  border-color: var(--c-gold);
  color: #4a3500;
}
.ph-role.host {
  background: linear-gradient(135deg, var(--c-accent), var(--c-accent-dark));
  border-color: var(--c-accent);
  color: white;
}

/* User info banner */
.user-info-banner {
  display: flex;
  align-items: center;
  gap: 1.2rem;
  padding: 1.2rem 1.5rem;
  background: linear-gradient(135deg, var(--c-bg-soft), rgba(13,148,136,0.1));
  border: 1px solid var(--c-border);
  border-radius: 14px;
  margin-bottom: 1.5rem;
}
.uib-icon { font-size: 2.5rem; }
.uib-body h3 { color: var(--c-primary); margin: 0 0 0.3rem; font-family: 'Segoe UI', sans-serif; }
.uib-body p { color: var(--c-text-muted); margin: 0; font-size: 0.92rem; line-height: 1.5; }

/* Favorite card со remove button */
.fav-card { position: relative; }
.remove-fav {
  position: absolute;
  top: 8px;
  right: 8px;
  width: 30px; height: 30px;
  border-radius: 50%;
  background: rgba(255,255,255,0.95);
  color: #c44;
  border: none;
  cursor: pointer;
  font-size: 1rem;
  font-weight: 700;
  z-index: 2;
  box-shadow: 0 2px 6px rgba(0,0,0,0.2);
  transition: all 0.15s;
}
.remove-fav:hover { background: #c44; color: white; transform: scale(1.1); }

/* Content */
.profile-content {
  max-width: 1100px;
  margin: -2rem auto 0;
  padding: 0 8% 3rem;
  position: relative;
  z-index: 1;
}

/* Admin info */
.admin-info-card {
  background: var(--c-card);
  border: 1px solid var(--c-border);
  border-radius: 16px;
  padding: 2rem;
  box-shadow: var(--shadow-md);
}
.admin-info-card h2 {
  color: var(--c-primary);
  font-family: 'Georgia', serif;
  margin: 0 0 1rem;
}
.admin-info-card ul { list-style: none; padding: 0; margin: 1rem 0; }
.admin-info-card li {
  padding: 0.6rem 0;
  border-bottom: 1px solid var(--c-bg-soft);
  color: var(--c-text);
}
.admin-info-card li:last-child { border-bottom: none; }
.admin-actions {
  display: flex; gap: 0.8rem; flex-wrap: wrap; margin-top: 1.5rem;
}
.btn-pri {
  background: var(--c-primary);
  color: white;
  padding: 0.7rem 1.4rem;
  border-radius: 25px;
  text-decoration: none;
  font-weight: 700;
  font-size: 0.9rem;
  transition: all 0.2s;
}
.btn-pri:hover { background: var(--c-accent); transform: translateY(-2px); }

/* 🆕 Host tab switcher */
.host-tabs {
  display: flex;
  gap: 0.5rem;
  background: var(--c-card);
  border: 1px solid var(--c-border);
  border-radius: 14px;
  padding: 0.4rem;
  margin-bottom: 2rem;
  box-shadow: var(--shadow-sm);
}
.ht-tab {
  flex: 1;
  background: transparent;
  border: none;
  padding: 0.85rem 1rem;
  border-radius: 10px;
  cursor: pointer;
  font-family: inherit;
  font-size: 0.95rem;
  font-weight: 600;
  color: var(--c-text-muted);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.55rem;
  transition: all 0.2s;
}
.ht-tab:hover:not(.active) {
  background: var(--c-bg-soft);
  color: var(--c-primary);
}
.ht-tab.active {
  background: linear-gradient(135deg, var(--c-primary), var(--c-primary-dark));
  color: white;
  box-shadow: 0 4px 12px rgba(44,95,124,0.3);
}
.ht-icon { font-size: 1.15rem; line-height: 1; }
.ht-label { font-weight: 700; }
.ht-count {
  background: rgba(255,255,255,0.25);
  padding: 0.15rem 0.6rem;
  border-radius: 12px;
  font-size: 0.82rem;
  font-weight: 800;
  min-width: 28px;
  text-align: center;
}
.ht-tab:not(.active) .ht-count {
  background: var(--c-bg-soft);
  color: var(--c-text);
}

/* Stats */
.stats-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1rem;
  margin-bottom: 2rem;
}
.stat-card {
  background: var(--c-card);
  border: 1px solid var(--c-border);
  border-radius: 14px;
  padding: 1.5rem 1rem;
  text-align: center;
  box-shadow: var(--shadow-sm);
}
.stat-card.total {
  background: linear-gradient(135deg, var(--c-primary), var(--c-primary-dark));
  color: white;
  border: none;
}
.sc-num {
  display: block;
  font-size: 2.2rem;
  font-weight: 800;
  color: var(--c-primary);
  font-family: 'Georgia', serif;
}
.stat-card.total .sc-num { color: white; }
.sc-label {
  display: block;
  font-size: 0.85rem;
  color: var(--c-text-muted);
  margin-top: 0.4rem;
  font-weight: 600;
}
.stat-card.total .sc-label { color: rgba(255,255,255,0.85); }

/* Empty state */
.empty-state {
  background: var(--c-card);
  border: 2px dashed var(--c-border);
  border-radius: 16px;
  padding: 4rem 2rem;
  text-align: center;
}
.empty-icon { font-size: 4rem; margin-bottom: 1rem; }
.empty-state h2 { color: var(--c-primary); margin: 0 0 0.5rem; font-family: 'Georgia', serif; }
.empty-state p { color: var(--c-text-muted); margin-bottom: 1.5rem; }
.btn-cta {
  background: linear-gradient(135deg, var(--c-accent), var(--c-accent-dark));
  color: white;
  padding: 0.9rem 2rem;
  border-radius: 30px;
  text-decoration: none;
  font-weight: 700;
}

/* My posts sections */
.my-section { margin-bottom: 2.5rem; }
.my-heading {
  color: var(--c-primary);
  font-family: 'Georgia', serif;
  font-size: 1.5rem;
  margin: 0 0 1rem;
  padding-bottom: 0.5rem;
  border-bottom: 2px solid var(--c-bg-soft);
}
.my-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 1rem;
}
.my-card {
  background: var(--c-card);
  border: 1px solid var(--c-border);
  border-radius: 12px;
  overflow: hidden;
  box-shadow: var(--shadow-sm);
  transition: transform 0.2s, box-shadow 0.2s;
}
.my-card:hover { transform: translateY(-3px); box-shadow: var(--shadow-md); }
.mc-link { text-decoration: none; color: inherit; display: block; }
.my-card img { width: 100%; height: 160px; object-fit: cover; display: block; }
.mc-body { padding: 1rem; }
.mc-body h3 { font-size: 0.98rem; color: var(--c-primary); margin: 0 0 0.4rem; }
/* Локација — pill badge како на главните cards */
.mc-loc {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  margin: 0 0 0.5rem;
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
.my-card:hover .mc-loc {
  background: linear-gradient(135deg, rgba(13,148,136,0.15), rgba(44,95,124,0.1));
  border-color: var(--c-accent);
}
.mc-loc .loc-icon {
  font-size: 0.9rem;
  color: var(--c-accent);
  line-height: 1;
}
.mc-loc .loc-text {
  text-transform: uppercase;
  font-size: 0.72rem;
  letter-spacing: 0.6px;
}
.mc-date { font-size: 0.75rem; color: var(--c-text-muted); margin: 0; }
.loading { text-align: center; padding: 3rem; color: var(--c-text-muted); }

@media (max-width: 750px) {
  .ph-inner { flex-direction: column; text-align: center; }
  .stats-row { grid-template-columns: repeat(2, 1fr); }
  .profile-content { padding: 0 4% 2rem; }
}
</style>
