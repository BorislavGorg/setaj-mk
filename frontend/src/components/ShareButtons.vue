<template>
  <div class="share-block">
    <div class="share-label">
      <span class="sl-icon">📤</span>
      <span class="sl-text">Сподели</span>
    </div>
    <div class="share-buttons">
      <a
        :href="facebookUrl"
        target="_blank"
        rel="noopener"
        class="sb-btn facebook"
        title="Сподели на Facebook"
      >
        <span class="sb-icon">f</span>
        <span class="sb-name">Facebook</span>
      </a>

      <a
        :href="whatsappUrl"
        target="_blank"
        rel="noopener"
        class="sb-btn whatsapp"
        title="Сподели на WhatsApp"
      >
        <span class="sb-icon">💬</span>
        <span class="sb-name">WhatsApp</span>
      </a>

      <a
        :href="viberUrl"
        target="_blank"
        rel="noopener"
        class="sb-btn viber"
        title="Сподели на Viber"
      >
        <span class="sb-icon">📱</span>
        <span class="sb-name">Viber</span>
      </a>

      <button
        class="sb-btn copy"
        :class="{ copied }"
        @click="copyLink"
        title="Копирај линк"
      >
        <span class="sb-icon">{{ copied ? '✓' : '🔗' }}</span>
        <span class="sb-name">{{ copied ? 'Копирано!' : 'Копирај линк' }}</span>
      </button>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ShareButtons',
  props: {
    title: { type: String, default: 'Шетај.мк' }
  },
  data() {
    return {
      copied: false
    }
  },
  computed: {
    fullUrl() {
      return window.location.href
    },
    encodedUrl() {
      return encodeURIComponent(this.fullUrl)
    },
    encodedTitle() {
      return encodeURIComponent(this.title + ' — Шетај.мк')
    },
    facebookUrl() {
      return `https://www.facebook.com/sharer/sharer.php?u=${this.encodedUrl}`
    },
    whatsappUrl() {
      return `https://api.whatsapp.com/send?text=${this.encodedTitle}%20${this.encodedUrl}`
    },
    viberUrl() {
      return `viber://forward?text=${this.encodedTitle}%20${this.encodedUrl}`
    }
  },
  methods: {
    async copyLink() {
      try {
        await navigator.clipboard.writeText(this.fullUrl)
        this.copied = true
        setTimeout(() => { this.copied = false }, 2000)
      } catch (e) {
        // Fallback за стари browsers
        const ta = document.createElement('textarea')
        ta.value = this.fullUrl
        document.body.appendChild(ta)
        ta.select()
        try { document.execCommand('copy') } catch {}
        document.body.removeChild(ta)
        this.copied = true
        setTimeout(() => { this.copied = false }, 2000)
      }
    }
  }
}
</script>

<style scoped>
.share-block {
  background: var(--c-card);
  border: 1px solid var(--c-border);
  border-radius: 14px;
  padding: 1.1rem 1.3rem;
  margin: 1.5rem 0;
  box-shadow: var(--shadow-sm);
}
.share-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.8rem;
  font-weight: 700;
  color: var(--c-primary);
  font-size: 1rem;
  font-family: 'Georgia', serif;
}
.sl-icon { font-size: 1.2rem; }
.share-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
}
.sb-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.55rem 1rem;
  border-radius: 20px;
  text-decoration: none;
  font-size: 0.88rem;
  font-weight: 700;
  font-family: inherit;
  cursor: pointer;
  border: none;
  transition: all 0.2s;
  color: white;
}
.sb-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0,0,0,0.2);
}
.sb-icon {
  font-size: 1rem;
  line-height: 1;
  width: 22px;
  height: 22px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: rgba(255,255,255,0.22);
  border-radius: 50%;
  font-weight: 800;
}
.sb-btn.facebook { background: #1877f2; }
.sb-btn.facebook:hover { background: #1462c4; }
.sb-btn.whatsapp { background: #25d366; }
.sb-btn.whatsapp:hover { background: #1da851; }
.sb-btn.viber { background: #7360f2; }
.sb-btn.viber:hover { background: #5e4dd0; }
.sb-btn.copy {
  background: linear-gradient(135deg, var(--c-primary), var(--c-primary-dark));
}
.sb-btn.copy:hover { background: var(--c-primary-dark); }
.sb-btn.copy.copied {
  background: linear-gradient(135deg, var(--c-accent), var(--c-accent-dark));
}

@media (max-width: 500px) {
  .sb-name { display: none; }
  .sb-btn { padding: 0.55rem 0.8rem; }
}
</style>
