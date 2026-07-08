<template>
  <div class="auth-page">
    <div class="auth-card">
      <div class="auth-header">
        <h1>👋 Добредојдовте</h1>
        <p>Најавете се за да продолжите</p>
      </div>

      <form @submit.prevent="submit" class="auth-form">
        <div class="fg">
          <label>Корисничко име или E-mail</label>
          <input v-model="username" type="text" required placeholder="admin или email@example.com" />
        </div>

        <div class="fg">
          <label>Лозинка</label>
          <input v-model="password" type="password" required placeholder="••••••••" />
        </div>

        <p v-if="error" class="error">⚠️ {{ error }}</p>

        <button type="submit" :disabled="loading" class="btn-submit">
          {{ loading ? 'Се најавувам...' : '🔓 Најави се' }}
        </button>
      </form>

      <div class="auth-footer">
        <p>Немате профил? <RouterLink to="/register">Регистрирај се</RouterLink></p>
      </div>
    </div>
  </div>
</template>

<script>
import { auth } from '../stores/auth'

export default {
  name: 'LoginView',
  data() {
    return { username: '', password: '', loading: false, error: '' }
  },
  methods: {
    async submit() {
      this.error = ''
      this.loading = true
      try {
        await auth.login(this.username, this.password)
        this.$router.push('/')
      } catch (e) {
        this.error = e.message
      } finally {
        this.loading = false
      }
    }
  }
}
</script>

<style scoped>
.auth-page {
  min-height: calc(100vh - 100px);
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--c-bg);
  padding: 2rem 1rem;
}
.auth-card {
  width: 100%;
  max-width: 440px;
  background: var(--c-card);
  border: 1px solid var(--c-border);
  border-radius: 18px;
  padding: 2.5rem 2rem;
  box-shadow: var(--shadow-lg);
}
.auth-header { text-align: center; margin-bottom: 2rem; }
.auth-header h1 {
  font-size: 1.8rem;
  color: var(--c-primary);
  margin: 0 0 0.4rem;
  font-family: 'Georgia', serif;
}
.auth-header p { color: var(--c-text-muted); margin: 0; }

.auth-form { display: flex; flex-direction: column; gap: 1.2rem; }
.fg { display: flex; flex-direction: column; }
.fg label {
  font-size: 0.85rem; font-weight: 700; color: var(--c-text);
  margin-bottom: 0.4rem;
}
.fg input {
  padding: 0.85rem 1rem;
  border: 1.5px solid var(--c-border);
  border-radius: 10px;
  font-size: 1rem;
  background: var(--c-bg);
  outline: none;
  transition: border-color 0.2s;
}
.fg input:focus { border-color: var(--c-primary); background: white; }

.btn-submit {
  background: linear-gradient(135deg, var(--c-primary), var(--c-primary-dark));
  color: white;
  border: none;
  padding: 1rem;
  border-radius: 10px;
  font-size: 1rem;
  font-weight: 700;
  cursor: pointer;
  margin-top: 0.5rem;
  transition: all 0.2s;
}
.btn-submit:hover:not(:disabled) {
  background: var(--c-accent);
  transform: translateY(-1px);
  box-shadow: 0 4px 14px rgba(13,148,136,0.4);
}
.btn-submit:disabled { opacity: 0.6; cursor: not-allowed; }

.error {
  background: #fde8e8;
  color: #c44;
  padding: 0.7rem 1rem;
  border-radius: 8px;
  margin: 0;
  font-size: 0.9rem;
}

.auth-footer { margin-top: 1.8rem; text-align: center; }
.auth-footer p { color: var(--c-text-muted); margin: 0 0 1rem; }
.auth-footer a { color: var(--c-primary); font-weight: 700; text-decoration: none; }
.auth-footer a:hover { color: var(--c-accent); }

.demo-info {
  margin-top: 1.2rem;
  padding: 0.8rem;
  background: var(--c-bg-soft);
  border: 1px dashed var(--c-border);
  border-radius: 8px;
  font-size: 0.85rem;
  color: var(--c-text-muted);
}
.demo-info code {
  background: white;
  padding: 0.2rem 0.5rem;
  border-radius: 4px;
  margin-left: 0.4rem;
  color: var(--c-primary);
  font-weight: 700;
}
</style>
