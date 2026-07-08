<template>
  <Teleport to="body">
    <Transition name="toast">
      <div v-if="show" class="toast-overlay" @click.self="close">
        <div class="toast-card">
          <!-- Конфети звезди (декорација) -->
          <div class="confetti">
            <span class="cf cf-1">🎉</span>
            <span class="cf cf-2">✨</span>
            <span class="cf cf-3">🎊</span>
            <span class="cf cf-4">⭐</span>
            <span class="cf cf-5">✨</span>
            <span class="cf cf-6">🎉</span>
          </div>

          <!-- Затвори -->
          <button class="toast-close" @click="close" title="Затвори">&times;</button>

          <!-- Главна икона -->
          <div class="toast-icon-wrap">
            <div class="toast-icon-bg"></div>
            <div class="toast-icon">{{ icon }}</div>
          </div>

          <!-- Содржина -->
          <h2 class="toast-title">{{ title }}</h2>
          <p class="toast-message">{{ message }}</p>

          <!-- Auto-close progress bar -->
          <div v-if="autoClose" class="toast-progress">
            <div class="tp-fill" :style="{ animationDuration: duration + 'ms' }"></div>
          </div>

          <!-- OK копче -->
          <button class="toast-btn" @click="close">
            {{ okText }}
          </button>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script>
export default {
  name: 'SuccessToast',
  props: {
    show: { type: Boolean, default: false },
    icon: { type: String, default: '🎉' },
    title: { type: String, default: 'Успешно!' },
    message: { type: String, default: 'Операцијата заврши успешно.' },
    okText: { type: String, default: 'Во ред' },
    autoClose: { type: Boolean, default: true },
    duration: { type: Number, default: 5000 }
  },
  emits: ['close'],
  data() {
    return {
      autoTimer: null
    }
  },
  watch: {
    show(val) {
      if (val && this.autoClose) {
        this.startAutoClose()
      } else if (!val) {
        this.clearAutoClose()
      }
    }
  },
  methods: {
    close() {
      this.clearAutoClose()
      this.$emit('close')
    },
    startAutoClose() {
      this.clearAutoClose()
      this.autoTimer = setTimeout(() => {
        this.close()
      }, this.duration)
    },
    clearAutoClose() {
      if (this.autoTimer) {
        clearTimeout(this.autoTimer)
        this.autoTimer = null
      }
    }
  },
  mounted() {
    if (this.show && this.autoClose) this.startAutoClose()
  },
  beforeUnmount() {
    this.clearAutoClose()
  }
}
</script>

<style scoped>
/* Overlay */
.toast-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  z-index: 99999;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
}

/* Card */
.toast-card {
  background: white;
  border-radius: 20px;
  padding: 2.5rem 2.2rem 2rem;
  max-width: 420px;
  width: 100%;
  text-align: center;
  position: relative;
  box-shadow:
    0 30px 80px rgba(0, 0, 0, 0.4),
    0 0 0 1px rgba(255, 255, 255, 0.1) inset;
  overflow: hidden;
}

/* Topbar gradient */
.toast-card::before {
  content: '';
  position: absolute;
  top: 0; left: 0; right: 0;
  height: 6px;
  background: linear-gradient(90deg, #0d9488, #14b8a6, #2dd4bf, #14b8a6, #0d9488);
  background-size: 200% 100%;
  animation: shimmer 2s linear infinite;
}
@keyframes shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

/* Close button */
.toast-close {
  position: absolute;
  top: 14px;
  right: 18px;
  background: none;
  border: none;
  font-size: 1.8rem;
  color: #999;
  cursor: pointer;
  line-height: 1;
  z-index: 2;
  padding: 0;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  transition: all 0.15s;
}
.toast-close:hover {
  background: #f0f0f0;
  color: #333;
}

/* Конфети */
.confetti {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
}
.cf {
  position: absolute;
  font-size: 1.5rem;
  opacity: 0;
  animation: confetti-fall 2.5s ease-out forwards;
}
.cf-1 { left: 12%;  top: -10%; animation-delay: 0.05s; }
.cf-2 { left: 28%;  top: -10%; animation-delay: 0.25s; font-size: 1.2rem; }
.cf-3 { left: 50%;  top: -10%; animation-delay: 0.15s; font-size: 1.8rem; }
.cf-4 { left: 70%;  top: -10%; animation-delay: 0.35s; font-size: 1.3rem; }
.cf-5 { left: 85%;  top: -10%; animation-delay: 0.1s; }
.cf-6 { left: 40%;  top: -10%; animation-delay: 0.45s; font-size: 1.4rem; }
@keyframes confetti-fall {
  0%   { transform: translateY(0) rotate(0deg);    opacity: 0; }
  10%  { opacity: 1; }
  100% { transform: translateY(400px) rotate(540deg); opacity: 0; }
}

/* Icon */
.toast-icon-wrap {
  position: relative;
  width: 88px;
  height: 88px;
  margin: 0 auto 1.3rem;
}
.toast-icon-bg {
  position: absolute;
  inset: 0;
  background: linear-gradient(135deg, #d1faf5, #99f6e4);
  border-radius: 50%;
  animation: pulse 2s ease-in-out infinite;
}
@keyframes pulse {
  0%, 100% { transform: scale(1);   opacity: 1; }
  50%      { transform: scale(1.1); opacity: 0.7; }
}
.toast-icon {
  position: relative;
  z-index: 1;
  font-size: 3.5rem;
  line-height: 88px;
  animation: bounce 1s ease-out;
}
@keyframes bounce {
  0%   { transform: scale(0) rotate(-180deg); }
  60%  { transform: scale(1.3) rotate(20deg); }
  100% { transform: scale(1) rotate(0); }
}

/* Title & Message */
.toast-title {
  font-size: 1.65rem;
  font-weight: 800;
  color: #0f766e;
  font-family: 'Georgia', serif;
  margin: 0 0 0.6rem;
  letter-spacing: -0.3px;
}
.toast-message {
  font-size: 0.98rem;
  color: #5a6b7a;
  line-height: 1.55;
  margin: 0 0 1.5rem;
}

/* Progress bar */
.toast-progress {
  height: 4px;
  background: #f0f4f8;
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 1.2rem;
}
.tp-fill {
  height: 100%;
  background: linear-gradient(90deg, #0d9488, #14b8a6);
  width: 100%;
  transform-origin: left;
  animation: shrink linear forwards;
}
@keyframes shrink {
  0%   { transform: scaleX(1); }
  100% { transform: scaleX(0); }
}

/* OK button */
.toast-btn {
  background: linear-gradient(135deg, #0d9488, #0f766e);
  color: white;
  border: none;
  padding: 0.85rem 2.5rem;
  border-radius: 28px;
  font-size: 1rem;
  font-weight: 700;
  cursor: pointer;
  font-family: inherit;
  box-shadow: 0 6px 18px rgba(13, 148, 136, 0.4);
  transition: all 0.2s;
}
.toast-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(13, 148, 136, 0.55);
}
.toast-btn:active {
  transform: translateY(0);
}

/* ── Transition анимации ── */
.toast-enter-active,
.toast-leave-active {
  transition: opacity 0.3s ease;
}
.toast-enter-active .toast-card,
.toast-leave-active .toast-card {
  transition: transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.toast-enter-from {
  opacity: 0;
}
.toast-enter-from .toast-card {
  transform: scale(0.7) translateY(-30px);
}
.toast-leave-to {
  opacity: 0;
}
.toast-leave-to .toast-card {
  transform: scale(0.9) translateY(10px);
}

@media (max-width: 500px) {
  .toast-card { padding: 2rem 1.5rem 1.5rem; }
  .toast-title { font-size: 1.4rem; }
  .toast-icon-wrap { width: 70px; height: 70px; }
  .toast-icon { font-size: 2.8rem; line-height: 70px; }
}
</style>
