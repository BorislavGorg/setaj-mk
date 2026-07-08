<template>
  <div class="add-view">
    <!-- Auth gate -->
    <AuthRequired
      v-if="!authState.isLoggedIn"
      title="Потребна е најава за додавање"
      message="За да додадете нов пост, прво потребно е да се најавите. Ако немате профил, можете брзо да се регистрирате како Домаќин."
    />

    <!-- Гостин нема право да додава -->
    <div v-else-if="!authState.isHost" class="not-host">
      <div class="nh-card">
        <div class="nh-icon">🏠</div>
        <h2>Само домаќини можат да додаваат постови</h2>
        <p>
          Вашиот профил е <strong>Гостин</strong> — можете да истражувате и да зачувувате
          омилени, но не и да додавате нови постови.
        </p>
        <p class="nh-hint">
          За да додавате постови, потребно е да се регистрирате нов профил како <strong>Домаќин</strong>.
        </p>
        <div class="nh-actions">
          <RouterLink to="/" class="nh-btn secondary">← Назад на почетна</RouterLink>
          <RouterLink to="/register" class="nh-btn primary">✨ Регистрирај се како Домаќин</RouterLink>
        </div>
      </div>
    </div>

    <template v-else>
      <div class="banner">
        <div class="banner-content">
          <span class="banner-label">➕ СПОДЕЛИ СО СВЕТОТ</span>
          <h2 class="banner-title">Додај Нов Пост</h2>
          <p class="banner-slogan">Сместување, авантура или ресторан — сподели го твоето место</p>
        </div>
        <svg class="banner-wave" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 60" preserveAspectRatio="none">
          <path d="M0,30 C360,55 720,5 1080,30 C1260,42 1380,18 1440,30 L1440,60 L0,60 Z" fill="var(--c-bg)"/>
        </svg>
      </div>

      <div class="container">

        <!-- Success екран -->
        <div v-if="submitted" class="success-card">
          <div class="success-icon">✅</div>
          <h2>{{ typeLabels[form.type] }} е успешно додаден!</h2>
          <p>Вашиот пост „<strong>{{ form.title }}</strong>" сега е достапен за сите.</p>
          <div class="success-actions">
            <RouterLink :to="successRoute" class="btn-secondary">Виж го</RouterLink>
            <button @click="addAnother" class="btn-primary">Додај уште еден</button>
            <RouterLink to="/profile" class="btn-secondary">Мој профил</RouterLink>
          </div>
        </div>

        <form v-else @submit.prevent="submit" class="form">

          <!-- Type selector -->
          <div class="form-card type-selector">
            <h2>📂 Категорија</h2>
            <p class="hint">Изберете што сакате да додадете:</p>
            <div class="type-grid">
              <label
                v-for="t in types"
                :key="t.value"
                class="type-option"
                :class="{ active: form.type === t.value }"
              >
                <input type="radio" v-model="form.type" :value="t.value" />
                <span class="type-icon">{{ t.icon }}</span>
                <span class="type-label">{{ t.label }}</span>
                <span class="type-desc">{{ t.desc }}</span>
              </label>
            </div>
          </div>

          <!-- Основни инфо -->
          <div class="form-card">
            <h2>📝 Основни информации</h2>

            <div class="fg">
              <label>Наслов <span class="req">*</span></label>
              <input v-model="form.title" type="text" required :placeholder="titlePlaceholder" />
            </div>

            <div class="fg">
              <label>Опис <span class="req">*</span></label>
              <textarea v-model="form.description" rows="4" required placeholder="Опишете ги деталите..."></textarea>
            </div>

            <div class="fg-row">
              <div class="fg">
                <label>Локација <span class="req">*</span></label>
                <input v-model="form.location" type="text" required placeholder="Скопје, Берово, Охрид..." />
              </div>
              <div class="fg" v-if="form.type !== 'gastronomy'">
                <label>Цена</label>
                <input v-model="form.price" type="text" placeholder="2.500 ден" />
              </div>
            </div>
          </div>

          <!-- Слики -->
          <div class="form-card">
            <h2>📸 Слики</h2>
            <p class="hint">До 10 слики</p>
            <label class="file-drop">
              <input type="file" multiple accept="image/*" @change="onFiles" hidden />
              <div class="drop-content">
                <span class="drop-icon">📤</span>
                <span>Кликни да избереш слики</span>
              </div>
            </label>
            <div v-if="form.images.length" class="img-preview">
              <div v-for="(img, i) in form.images" :key="i" class="img-thumb">
                <img :src="img" alt="" />
                <button type="button" class="img-remove" @click="removeImage(i)">✕</button>
              </div>
            </div>
          </div>

          <!-- Само за сместување — капацитет/кревети/check in/out -->
          <div class="form-card" v-if="form.type === 'listing'">
            <h2>👥 Капацитет</h2>
            <div class="fg-row">
              <div class="fg">
                <label>Макс. Капацитет</label>
                <input v-model.number="form.capacity" type="number" min="1" />
              </div>
              <div class="fg">
                <label>Кревети</label>
                <input v-model.number="form.beds" type="number" min="1" />
              </div>
            </div>
            <div class="fg-row">
              <div class="fg">
                <label>Check In</label>
                <input v-model="form.checkIn" type="time" />
              </div>
              <div class="fg">
                <label>Check Out</label>
                <input v-model="form.checkOut" type="time" />
              </div>
            </div>
          </div>

          <!-- Amenities — само за сместување -->
          <div class="form-card" v-if="form.type === 'listing'">
            <h2>✨ Погодности</h2>
            <div class="amen-grid">
              <label v-for="a in amenitiesList" :key="a.key" class="amen-toggle" :class="{ on: form.amenities[a.key] }">
                <input type="checkbox" v-model="form.amenities[a.key]" hidden />
                <span class="amen-icon">{{ a.icon }}</span>
                <span>{{ a.label }}</span>
              </label>
            </div>
          </div>

          <!-- Контакт телефони — само за гастрономија -->
          <div class="form-card" v-if="form.type === 'gastronomy'">
            <h2>📞 Контакт</h2>
            <div class="fg">
              <label>Телефонски броеви (по еден во ред)</label>
              <textarea v-model="phonesText" rows="3" placeholder="070 123 456&#10;02 1234 567"></textarea>
            </div>
          </div>

          <!-- Вклучено / Не вклучено -->
          <div class="form-card">
            <h2>📋 Вклучено / Не е вклучено (опционо)</h2>
            <div class="fg">
              <label>Вклучено (по еден во ред)</label>
              <textarea v-model="includedText" rows="3" :placeholder="includedPlaceholder"></textarea>
            </div>
            <div class="fg">
              <label>Не е вклучено</label>
              <textarea v-model="notIncludedText" rows="2" placeholder="Транспорт&#10;Храна"></textarea>
            </div>
          </div>

          <!-- Submit -->
          <div class="form-actions">
            <button type="submit" class="btn-submit" :disabled="loading">
              {{ loading ? '⏳ Се додава...' : '✅ Додај ' + typeLabels[form.type] }}
            </button>
            <p v-if="error" class="error-msg">⚠️ {{ error }}</p>
          </div>
        </form>
      </div>
    </template>
  </div>
</template>

<script>
import AuthRequired from '../components/AuthRequired.vue'
import { authState, auth } from '../stores/auth'

export default {
  name: 'AddListingView',
  components: { AuthRequired },

  data() {
    return {
      authState,
      loading: false,
      submitted: false,
      submittedId: '',
      error: '',
      includedText: '',
      notIncludedText: '',
      phonesText: '',

      types: [
        { value: 'listing',     icon: '🏡', label: 'Сместување',  desc: 'Вила, апартман, куќа' },
        { value: 'adventure',   icon: '🎢', label: 'Авантура',    desc: 'Тура, активност, доживување' },
        { value: 'gastronomy',  icon: '🍽️', label: 'Гастрономија', desc: 'Ресторан, кафеана' }
      ],

      typeLabels: {
        listing: 'Сместувањето',
        adventure: 'Авантурата',
        gastronomy: 'Рестораниот'
      },

      amenitiesList: [
        { key: 'hasWifi', icon: '📶', label: 'Wi-Fi' },
        { key: 'hasParking', icon: '🅿️', label: 'Паркинг' },
        { key: 'hasPool', icon: '🏊', label: 'Базен' },
        { key: 'hasAC', icon: '❄️', label: 'Клима/Греење' },
        { key: 'hasSauna', icon: '🧖', label: 'Сауна' },
        { key: 'hasJacuzzi', icon: '🛁', label: 'Џакузи' },
        { key: 'hasKitchen', icon: '🍳', label: 'Кујна' },
        { key: 'isPetFriendly', icon: '🐾', label: 'Pet Friendly' },
      ],

      form: this.emptyForm()
    }
  },

  computed: {
    titlePlaceholder() {
      if (this.form.type === 'listing')   return 'Пр. Вила со базен во Дојран'
      if (this.form.type === 'adventure') return 'Пр. ATV тура на Осоговските планини'
      return 'Пр. Ресторан Воденица Крива Паланка'
    },
    includedPlaceholder() {
      if (this.form.type === 'listing')   return 'Греење/Ладење\nWi-Fi\nПаркинг'
      if (this.form.type === 'adventure') return 'Локален водич\nОпрема\nОсигурување'
      return 'Македонска кујна\nЖиво пеење\nПаркинг'
    },
    successRoute() {
      if (this.form.type === 'listing')   return `/listing/${this.submittedId}`
      if (this.form.type === 'adventure') return `/adventure/${this.submittedId}`
      return `/gastronomy/${this.submittedId}`
    }
  },

  methods: {
    emptyForm() {
      return {
        type: 'listing',
        title: '', description: '', location: '', price: '',
        badge: '', isFeatured: false,
        images: [],
        capacity: null, beds: null,
        checkIn: '14:00', checkOut: '11:00',
        amenities: {
          hasWifi: false, hasParking: false, hasPool: false,
          hasAC: false, hasSauna: false, hasJacuzzi: false,
          hasKitchen: false, isPetFriendly: false
        }
      }
    },

    onFiles(e) {
      const files = [...e.target.files]
      files.slice(0, 10 - this.form.images.length).forEach(file => {
        const reader = new FileReader()
        reader.onload = (ev) => this.form.images.push(ev.target.result)
        reader.readAsDataURL(file)
      })
      e.target.value = ''
    },

    removeImage(i) { this.form.images.splice(i, 1) },

    async submit() {
      this.error = ''
      if (this.form.images.length === 0) {
        this.error = 'Додајте барем една слика.'
        return
      }
      this.loading = true
      try {
        const endpoints = {
          listing: '/api/add-listing',
          adventure: '/api/add-adventure',
          gastronomy: '/api/add-gastronomy'
        }
        const payload = {
          ...this.form,
          included: this.includedText.split('\n').map(s => s.trim()).filter(Boolean),
          notIncluded: this.notIncludedText.split('\n').map(s => s.trim()).filter(Boolean),
          phones: this.phonesText.split('\n').map(s => s.trim()).filter(Boolean)
        }
        const res = await fetch(`http://localhost:3000${endpoints[this.form.type]}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', ...auth.authHeader() },
          body: JSON.stringify(payload)
        })
        const data = await res.json()
        if (!data.success) throw new Error(data.error || 'Грешка')
        this.submittedId = data.id
        this.submitted = true
      } catch (err) {
        this.error = err.message
      } finally {
        this.loading = false
      }
    },

    addAnother() {
      const type = this.form.type
      this.form = this.emptyForm()
      this.form.type = type
      this.includedText = ''
      this.notIncludedText = ''
      this.phonesText = ''
      this.submitted = false
      this.submittedId = ''
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }
}
</script>

<style scoped>
.add-view { min-height: 100vh; background: var(--c-bg); }

.banner {
  position: relative;
  background: linear-gradient(135deg, var(--c-accent), var(--c-accent-dark));
  padding: 3rem 8% 4rem;
  overflow: hidden;
  text-align: center;
}
.banner-wave { position: absolute; bottom: -1px; left: 0; width: 100%; height: 60px; }
.banner-content { position: relative; z-index: 1; }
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
  margin-bottom: 1rem;
}
.banner-title {
  font-size: 2.3rem;
  color: white;
  margin: 0 0 0.5rem;
  font-family: 'Georgia', serif;
  font-weight: 700;
}
.banner-slogan { color: rgba(255,255,255,0.95); font-size: 1.05rem; margin: 0; font-style: italic; }

.container { max-width: 900px; margin: 0 auto; padding: 2rem; }

.form-card {
  background: var(--c-card);
  border: 1px solid var(--c-border);
  border-radius: 14px;
  padding: 1.8rem;
  margin-bottom: 1.2rem;
  box-shadow: var(--shadow-sm);
}
.form-card h2 {
  color: var(--c-primary);
  font-size: 1.25rem;
  margin: 0 0 1.2rem;
  padding-bottom: 0.5rem;
  border-bottom: 2px solid var(--c-bg-soft);
  font-family: 'Segoe UI', sans-serif;
  font-weight: 800;
}
.hint { color: var(--c-text-light); font-size: 0.88rem; margin: 0 0 1rem; }

/* Type selector */
.type-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1rem;
}
.type-option {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 1.5rem 1rem;
  border: 2px solid var(--c-border);
  border-radius: 12px;
  cursor: pointer;
  text-align: center;
  transition: all 0.2s;
  background: var(--c-bg);
}
.type-option:hover { border-color: var(--c-primary-light); }
.type-option.active {
  background: linear-gradient(135deg, rgba(13,148,136,0.1), rgba(44,95,124,0.1));
  border-color: var(--c-primary);
  box-shadow: 0 4px 12px rgba(13,148,136,0.2);
}
.type-option input { display: none; }
.type-icon { font-size: 2.5rem; margin-bottom: 0.4rem; }
.type-label {
  font-weight: 700;
  color: var(--c-primary);
  font-size: 1.05rem;
  margin-bottom: 0.2rem;
}
.type-desc { font-size: 0.78rem; color: var(--c-text-muted); }

.fg { margin-bottom: 1rem; }
.fg label { display: block; font-size: 0.85rem; font-weight: 700; color: var(--c-text); margin-bottom: 0.4rem; }
.fg input, .fg textarea {
  width: 100%; padding: 0.7rem 0.9rem;
  border: 1.5px solid var(--c-border);
  border-radius: 8px;
  font-size: 0.95rem; font-family: inherit;
  background: var(--c-bg); color: var(--c-text);
  box-sizing: border-box; outline: none;
}
.fg input:focus, .fg textarea:focus { border-color: var(--c-primary); background: white; }
.req { color: #c44; }
.fg-row { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }

.file-drop {
  display: block;
  border: 2px dashed var(--c-border-dark);
  border-radius: 12px;
  padding: 2rem;
  text-align: center;
  cursor: pointer;
  background: var(--c-bg-soft);
}
.file-drop:hover { border-color: var(--c-primary); }
.drop-content { display: flex; flex-direction: column; gap: 0.3rem; align-items: center; }
.drop-icon { font-size: 2.5rem; }

.img-preview {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 0.7rem;
  margin-top: 1rem;
}
.img-thumb { position: relative; aspect-ratio: 1; border-radius: 8px; overflow: hidden; }
.img-thumb img { width: 100%; height: 100%; object-fit: cover; }
.img-remove {
  position: absolute; top: 4px; right: 4px;
  background: rgba(229,57,53,0.9); color: white; border: none;
  width: 24px; height: 24px; border-radius: 50%; cursor: pointer;
}

.amen-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 0.6rem; }
.amen-toggle {
  display: flex; align-items: center; gap: 0.6rem;
  padding: 0.75rem 1rem;
  border: 1.5px solid var(--c-border);
  border-radius: 10px; cursor: pointer;
  font-size: 0.92rem; color: var(--c-text);
  background: var(--c-bg);
}
.amen-toggle:hover { border-color: var(--c-primary); }
.amen-toggle.on {
  background: var(--c-bg-soft);
  border-color: var(--c-primary);
  color: var(--c-primary);
  font-weight: 600;
}
.amen-icon { font-size: 1.2rem; }

.form-actions { text-align: center; margin: 2rem 0 3rem; }
.btn-submit {
  background: linear-gradient(135deg, var(--c-primary), var(--c-primary-dark));
  color: white; border: none;
  padding: 1rem 3rem;
  font-size: 1.1rem; font-weight: 700;
  border-radius: 30px; cursor: pointer;
  box-shadow: var(--shadow-md);
}
.btn-submit:hover:not(:disabled) {
  background: linear-gradient(135deg, var(--c-accent), var(--c-accent-dark));
  transform: translateY(-2px);
}
.btn-submit:disabled { opacity: 0.6; cursor: not-allowed; }
.error-msg { color: #c44; margin-top: 0.8rem; font-weight: 600; }

.success-card {
  background: var(--c-card);
  border-radius: 16px;
  padding: 3rem 2rem;
  text-align: center;
  box-shadow: var(--shadow-lg);
}
.success-icon { font-size: 4rem; margin-bottom: 1rem; }
.success-card h2 { color: var(--c-primary); margin-bottom: 0.5rem; font-family: 'Georgia', serif; }
.success-card p { color: var(--c-text-muted); margin-bottom: 1.5rem; }
.success-actions { display: flex; gap: 0.8rem; justify-content: center; flex-wrap: wrap; }
.btn-primary, .btn-secondary {
  padding: 0.8rem 1.6rem; border-radius: 25px;
  font-weight: 600; cursor: pointer;
  text-decoration: none; border: none; font-size: 0.95rem;
  font-family: inherit;
}
.btn-primary { background: var(--c-primary); color: white; }
.btn-primary:hover { background: var(--c-accent); }
.btn-secondary { background: white; color: var(--c-primary); border: 2px solid var(--c-primary); }
.btn-secondary:hover { background: var(--c-bg-soft); }

@media (max-width: 700px) {
  .type-grid { grid-template-columns: 1fr; }
  .fg-row { grid-template-columns: 1fr; }
  .amen-grid { grid-template-columns: 1fr; }
}

/* Not host warning */
.not-host {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 60vh;
  padding: 2rem;
}
.nh-card {
  background: var(--c-card);
  border: 1px solid var(--c-border);
  border-radius: 20px;
  padding: 3rem 2rem;
  text-align: center;
  max-width: 520px;
  box-shadow: var(--shadow-lg);
}
.nh-icon { font-size: 4rem; margin-bottom: 1rem; }
.nh-card h2 {
  color: var(--c-primary);
  font-family: 'Segoe UI', sans-serif;
  font-weight: 800;
  margin: 0 0 1rem;
}
.nh-card p { color: var(--c-text); line-height: 1.6; margin: 0 0 0.7rem; }
.nh-hint {
  background: var(--c-bg-soft);
  padding: 0.8rem;
  border-radius: 10px;
  font-size: 0.92rem;
  margin: 1rem 0 1.5rem !important;
}
.nh-actions { display: flex; gap: 0.7rem; justify-content: center; flex-wrap: wrap; }
.nh-btn {
  padding: 0.85rem 1.5rem;
  border-radius: 25px;
  font-weight: 700;
  text-decoration: none;
  font-size: 0.92rem;
  transition: all 0.2s;
}
.nh-btn.primary { background: linear-gradient(135deg, var(--c-accent), var(--c-accent-dark)); color: white; }
.nh-btn.primary:hover { transform: translateY(-2px); }
.nh-btn.secondary { background: white; color: var(--c-primary); border: 2px solid var(--c-primary); }
.nh-btn.secondary:hover { background: var(--c-bg-soft); }
</style>
