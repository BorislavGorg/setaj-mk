<template>
  <section class="review-section">
    <!-- Форма за нов коментар (горе) -->
    <div class="review-form-card">
      <h2 class="form-title">{{ title }}</h2>
      <p v-if="subtitle" class="form-subtitle">{{ subtitle }}</p>

      <div v-if="sent" class="success-msg">
        ✅ Вашиот коментар е успешно испратен!
      </div>

      <form v-else @submit.prevent="submit">
        <div class="row">
          <div class="fg">
            <label>Име и Презиме <span class="req">*</span></label>
            <input v-model="form.name" type="text" required placeholder="Стефан Стефковски" />
          </div>
          <div class="fg">
            <label>
              E-Mail <span class="req">*</span>
              <span class="hint">(не се објавува јавно)</span>
            </label>
            <input v-model="form.email" type="email" required placeholder="primer@email.com" />
          </div>
        </div>

        <!-- ⭐ Rating звезди -->
        <div class="fg rating-fg">
          <label>Твојот рејтинг <span class="req">*</span></label>
          <div class="stars-input">
            <button
              v-for="n in 5"
              :key="n"
              type="button"
              class="star-btn"
              :class="{
                active: (hoverRating || form.rating) >= n,
                committed: form.rating >= n && !hoverRating
              }"
              @click="form.rating = n"
              @mouseenter="hoverRating = n"
              @mouseleave="hoverRating = 0"
              :title="`${n} ${n === 1 ? 'ѕвезда' : 'ѕвезди'}`"
            >★</button>
            <span v-if="form.rating || hoverRating" class="rating-label">
              {{ ratingText(hoverRating || form.rating) }}
            </span>
          </div>
        </div>

        <div class="fg">
          <label>Коментар <span class="req">*</span></label>
          <textarea v-model="form.comment" rows="5" required placeholder="Оставете го Вашиот коментар тука..."></textarea>
        </div>
        <div class="actions">
          <button type="submit" class="btn-submit" :disabled="submitting || !form.rating">
            💬 {{ submitting ? 'Се испраќа...' : 'Коментирај' }}
          </button>
        </div>
      </form>
    </div>

    <!-- Постоечки коментари (под формата) -->
    <div v-if="reviews.length" class="reviews-list">
      <div class="reviews-header">
        <h2 class="reviews-title">Коментари ({{ reviews.length }})</h2>
        <div v-if="avgRating > 0" class="avg-rating">
          <div class="avg-stars">
            <span v-for="n in 5" :key="n" class="star" :class="{ filled: avgRating >= n - 0.5 }">★</span>
          </div>
          <span class="avg-num">{{ avgRating }}</span>
          <span class="avg-out">/ 5</span>
          <span class="avg-count">· {{ ratingCount }} {{ ratingCount === 1 ? 'оцена' : 'оцени' }}</span>
        </div>
      </div>
      <div v-for="(r, i) in reviews" :key="i" class="review-card">
        <div class="review-top">
          <div class="review-name-wrap">
            <span class="review-name">{{ r.name }}</span>
            <div v-if="r.rating" class="review-stars">
              <span v-for="n in 5" :key="n" class="rs-star" :class="{ filled: r.rating >= n }">★</span>
            </div>
          </div>
          <div class="review-actions">
            <span class="review-date">{{ formatDate(r.date) }}</span>
            <!-- 🛡️ Admin: бриши коментар -->
            <button
              v-if="authState.isAdmin"
              @click="deleteReview(i)"
              class="btn-delete-review"
              title="Избриши коментар (само админ)"
            >🗑️</button>
          </div>
        </div>
        <p class="review-text">{{ r.comment }}</p>
      </div>
    </div>
  </section>
</template>

<script>
import { ratings } from '../stores/ratings'
import { authState } from '../stores/auth'

export default {
  name: 'ReviewBox',
  props: {
    itemId: { type: String, required: true },
    type: { type: String, default: 'listing' }, // listing | adventure | gastronomy
    title: { type: String, default: 'Остави Коментар' },
    subtitle: { type: String, default: '' }
  },
  data() {
    return {
      reviews: [],
      authState,        // 🆕 за прикажување на admin копчиња
      form: { name: '', email: '', comment: '', rating: 0 },
      sent: false,
      submitting: false,
      hoverRating: 0
    }
  },
  computed: {
    withRating() {
      return this.reviews.filter(r => typeof r.rating === 'number' && r.rating > 0)
    },
    ratingCount() {
      return this.withRating.length
    },
    avgRating() {
      if (!this.withRating.length) return 0
      const sum = this.withRating.reduce((s, r) => s + r.rating, 0)
      return Math.round((sum / this.withRating.length) * 10) / 10
    }
  },
  methods: {
    ratingText(n) {
      return ['', 'Лошо', 'Под просек', 'Просечно', 'Добро', 'Одлично!'][n] || ''
    },
    initials(name) {
      return (name || '?').trim().split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase()
    },
    formatDate(d) {
      try {
        const date = new Date(d)
        return date.toLocaleDateString('mk-MK', { day: '2-digit', month: '2-digit', year: 'numeric' })
          + ' ' + date.toLocaleTimeString('mk-MK', { hour: '2-digit', minute: '2-digit' })
      } catch { return '' }
    },
    storageKey() {
      return `setaj_reviews_${this.type}_${this.itemId}`
    },
    fetchReviews() {
      // Локално складирање во browser-от — не оди никаде на сервер
      try {
        const stored = localStorage.getItem(this.storageKey())
        this.reviews = stored ? JSON.parse(stored) : []
      } catch (e) {
        this.reviews = []
      }
    },
    submit() {
      if (!this.form.rating) {
        alert('Те молам избери рејтинг (1-5 ѕвезди)')
        return
      }
      this.submitting = true
      try {
        const newReview = {
          name: this.form.name.trim(),
          email: this.form.email.trim(),
          comment: this.form.comment.trim(),
          rating: this.form.rating,
          date: new Date().toISOString()
        }
        const updated = [newReview, ...this.reviews]
        localStorage.setItem(this.storageKey(), JSON.stringify(updated))
        this.reviews = updated
        // 🔄 Инвалидирај го cache за rating
        ratings.invalidate(this.type, this.itemId)
        this.sent = true
        this.form = { name: '', email: '', comment: '', rating: 0 }
        this.hoverRating = 0
        setTimeout(() => { this.sent = false }, 4000)
      } catch (e) {
        alert('Грешка при зачувување: ' + e.message)
      } finally {
        this.submitting = false
      }
    },

    // 🛡️ Admin: бриши коментар (само admin може да го повика ова)
    deleteReview(index) {
      if (!this.authState.isAdmin) return
      const r = this.reviews[index]
      const confirmText = `Дали сакаш да го избришеш овој коментар?\n\nАвтор: ${r.name}\nКоментар: "${(r.comment || '').slice(0, 80)}${r.comment && r.comment.length > 80 ? '...' : ''}"`
      if (!confirm(confirmText)) return
      try {
        const updated = this.reviews.filter((_, i) => i !== index)
        localStorage.setItem(this.storageKey(), JSON.stringify(updated))
        this.reviews = updated
        ratings.invalidate(this.type, this.itemId)  // освежи cache за рејтинг
      } catch (e) {
        alert('Грешка при бришење: ' + e.message)
      }
    }
  },
  mounted() {
    this.fetchReviews()
  },
  watch: {
    itemId() { this.fetchReviews() }
  }
}
</script>

<style scoped>
.review-section {
  max-width: 1200px;
  margin: 0 auto 2.5rem;
  padding: 0 2rem;
}

/* Постоечки коментари (под формата) */
.reviews-list { margin-top: 2.5rem; }
.reviews-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
  margin-bottom: 1.2rem;
}
.reviews-title {
  font-size: 1.8rem;
  color: var(--c-primary);
  font-family: 'Georgia', serif;
  font-weight: 700;
  margin: 0;
}
.avg-rating {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  background: linear-gradient(135deg, #fff8e1, #ffeaa7);
  border: 1px solid #f0b542;
  padding: 0.5rem 1rem;
  border-radius: 25px;
  box-shadow: var(--shadow-sm);
}
.avg-stars { display: inline-flex; gap: 1px; }
.avg-stars .star { font-size: 1.1rem; color: #ddd; line-height: 1; }
.avg-stars .star.filled { color: #f0b542; text-shadow: 0 1px 2px rgba(240,181,66,0.4); }
.avg-num { font-weight: 800; color: #4a3500; font-size: 1.05rem; }
.avg-out { color: #6e5520; font-size: 0.88rem; font-weight: 600; }
.avg-count { color: #6e5520; font-size: 0.85rem; font-style: italic; margin-left: 0.3rem; }

/* Review stars во картичка */
.review-stars { display: inline-flex; gap: 1px; margin-left: 0.5rem; }
.rs-star { font-size: 0.95rem; color: #ddd; line-height: 1; }
.rs-star.filled { color: #f0b542; }

/* Stars input во форма */
.rating-fg {
  background: linear-gradient(135deg, var(--c-bg-soft), rgba(240,181,66,0.06));
  padding: 1rem 1.2rem;
  border-radius: 12px;
  border: 1px solid var(--c-border);
  margin-bottom: 1rem;
}
.stars-input {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  margin-top: 0.5rem;
}
.star-btn {
  background: none;
  border: none;
  font-size: 2rem;
  line-height: 1;
  cursor: pointer;
  color: #ddd;
  padding: 0 0.15rem;
  transition: all 0.15s;
  font-family: inherit;
}
.star-btn:hover, .star-btn.active {
  color: #f0b542;
  transform: scale(1.15);
  text-shadow: 0 2px 4px rgba(240,181,66,0.4);
}
.star-btn.committed { color: #f0b542; }
.rating-label {
  margin-left: 0.8rem;
  font-weight: 700;
  color: var(--c-accent-dark);
  font-size: 0.95rem;
}
.review-card {
  background: var(--c-card);
  border: 1px solid var(--c-border);
  border-radius: 12px;
  padding: 1.1rem 1.4rem;
  margin-bottom: 0.8rem;
  box-shadow: var(--shadow-sm);
}
.review-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.7rem;
  gap: 1rem;
  flex-wrap: wrap;
}
.review-name-wrap {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
}
.review-name {
  font-weight: 700;
  color: var(--c-primary);
  font-size: 1.05rem;
  font-family: 'Georgia', serif;
}
.review-tag { font-size: 0.95rem; }

/* Actions container (date + admin delete) */
.review-actions {
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
}
.review-date {
  font-size: 0.82rem;
  color: var(--c-text-muted);
  font-style: italic;
}

/* 🛡️ Admin: бриши копче */
.btn-delete-review {
  background: white;
  border: 1.5px solid #fecaca;
  color: #c44;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  font-size: 0.95rem;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s;
  font-family: inherit;
  padding: 0;
  line-height: 1;
}
.btn-delete-review:hover {
  background: #c44;
  border-color: #c44;
  color: white;
  transform: scale(1.1);
  box-shadow: 0 3px 10px rgba(196,68,68,0.4);
}
.review-text {
  color: var(--c-text);
  line-height: 1.6;
  font-size: 0.95rem;
  margin: 0;
  font-weight: 600;
}

/* Форма */
.review-form-card {
  background: var(--c-card);
  border: 1px solid var(--c-border);
  border-radius: 14px;
  padding: 1.8rem 2rem;
  box-shadow: var(--shadow-sm);
}
.form-title {
  font-size: 1.4rem;
  color: var(--c-primary);
  font-family: 'Georgia', serif;
  font-weight: 700;
  margin: 0 0 0.3rem;
}
.form-subtitle {
  color: var(--c-text-muted);
  font-size: 0.92rem;
  margin: 0 0 1.5rem;
  font-style: italic;
}

.row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
  margin-bottom: 1rem;
}
.fg { display: flex; flex-direction: column; margin-bottom: 1rem; }
.fg label {
  font-size: 0.88rem;
  font-weight: 600;
  color: var(--c-text);
  margin-bottom: 0.4rem;
}
.fg .req { color: #c45a5a; }
.fg .hint {
  font-style: italic;
  font-weight: 400;
  color: var(--c-text-muted);
  font-size: 0.82rem;
}

.fg input,
.fg textarea {
  padding: 0.75rem 0.9rem;
  border: 1.5px solid var(--c-border);
  border-radius: 8px;
  font-size: 0.95rem;
  font-family: inherit;
  outline: none;
  background: var(--c-bg);
  color: var(--c-text);
  transition: border-color 0.2s, background 0.2s;
  resize: vertical;
}
.fg input:focus,
.fg textarea:focus {
  border-color: var(--c-primary);
  background: white;
}

.actions { display: flex; justify-content: flex-end; margin-top: 0.5rem; }
.btn-submit {
  background: linear-gradient(135deg, var(--c-primary), var(--c-primary-dark));
  color: white;
  border: none;
  padding: 0.8rem 1.8rem;
  border-radius: 25px;
  font-size: 0.95rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s;
  font-family: inherit;
}
.btn-submit:hover:not(:disabled) {
  background: var(--c-accent);
  transform: translateY(-1px);
  box-shadow: 0 4px 14px rgba(13,148,136,0.4);
}
.btn-submit:disabled { opacity: 0.6; cursor: not-allowed; }

.success-msg {
  background: var(--c-bg-soft);
  border: 1.5px solid var(--c-accent);
  color: var(--c-primary-dark);
  padding: 1rem;
  border-radius: 10px;
  text-align: center;
  font-weight: 600;
}

@media (max-width: 600px) {
  .row { grid-template-columns: 1fr; }
  .review-section { padding: 0 1rem; }
  .review-form-card { padding: 1.2rem; }
}
</style>
