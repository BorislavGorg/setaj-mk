<template>
  <div class="auth-required">
    <div class="ar-card">
      <div class="ar-icon-wrap">
        <div class="ar-icon">🔒</div>
      </div>
      <h2 class="ar-title">{{ title }}</h2>
      <p class="ar-msg">{{ message }}</p>
      <div class="ar-actions">
        <RouterLink to="/login" class="ar-btn ar-primary">
          <span class="ar-btn-icon">🔓</span>
          <span class="ar-btn-text">Најави се</span>
        </RouterLink>
        <RouterLink to="/register" class="ar-btn ar-secondary">
          <span class="ar-btn-icon">✨</span>
          <span class="ar-btn-text">Регистрирај се</span>
        </RouterLink>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'AuthRequired',
  props: {
    title: { type: String, default: 'Потребна е најава' },
    message: { type: String, default: 'За да продолжите, потребно е да се најавите или регистрирате.' }
  }
}
</script>

<style scoped>
.auth-required {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 4rem 1rem;
  min-height: 60vh;
  background: var(--c-bg);
}
.ar-card {
  background: var(--c-card);
  border: 1px solid var(--c-border);
  border-radius: 20px;
  padding: 3rem 2.5rem;
  text-align: center;
  max-width: 500px;
  width: 100%;
  box-shadow: var(--shadow-lg);
  position: relative;
}

.ar-icon-wrap {
  width: 90px;
  height: 90px;
  margin: 0 auto 1.5rem;
  background: linear-gradient(135deg, var(--c-bg-soft), rgba(13,148,136,0.1));
  border: 2px solid var(--c-border);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: var(--shadow-sm);
}
.ar-icon {
  font-size: 2.8rem;
  line-height: 1;
}

.ar-title {
  color: var(--c-primary);
  font-family: 'Segoe UI', system-ui, sans-serif;
  font-size: 1.6rem;
  font-weight: 800;
  margin: 0 0 0.7rem;
  letter-spacing: -0.3px;
}
.ar-msg {
  color: var(--c-text-muted);
  font-size: 0.98rem;
  line-height: 1.6;
  margin: 0 0 2rem;
}

.ar-actions {
  display: flex;
  gap: 0.8rem;
  justify-content: center;
  flex-wrap: wrap;
}

.ar-btn {
  display: inline-flex !important;
  align-items: center;
  gap: 0.5rem;
  padding: 0.95rem 1.8rem !important;
  border-radius: 30px;
  font-weight: 700 !important;
  text-decoration: none;
  font-size: 0.95rem;
  transition: all 0.25s;
  min-width: 170px;
  justify-content: center;
  font-family: inherit;
  border: 2px solid transparent;
  cursor: pointer;
}

.ar-btn-icon { font-size: 1.1rem; line-height: 1; }
.ar-btn-text { line-height: 1; }

.ar-primary {
  background: linear-gradient(135deg, var(--c-primary), var(--c-primary-dark)) !important;
  color: white !important;
  box-shadow: 0 4px 16px rgba(44,95,124,0.35);
}
.ar-primary:hover {
  background: linear-gradient(135deg, var(--c-accent), var(--c-accent-dark)) !important;
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(13,148,136,0.4);
}

.ar-secondary {
  background: var(--c-card) !important;
  color: var(--c-primary) !important;
  border-color: var(--c-primary);
}
.ar-secondary:hover {
  background: var(--c-bg-soft) !important;
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

@media (max-width: 500px) {
  .ar-card { padding: 2rem 1.5rem; }
  .ar-title { font-size: 1.35rem; }
  .ar-actions { flex-direction: column; }
  .ar-btn { width: 100%; }
}
</style>
