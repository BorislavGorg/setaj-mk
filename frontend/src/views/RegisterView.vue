<template>
  <div class="auth-page">
    <div class="auth-card">
      <div class="auth-header">
        <h1>✨ Регистрирај се</h1>
        <p>Создајте свој профил на Шетај.мк</p>
      </div>

      <form @submit.prevent="submit" class="auth-form">

        <!-- Role selector -->
        <div class="fg">
          <label>Тип на профил <span class="req">*</span></label>
          <div class="role-grid">
            <label class="role-option" :class="{ active: form.role === 'user' }">
              <input type="radio" v-model="form.role" value="user" hidden />
              <span class="role-icon">🧳</span>
              <span class="role-title">Гостин</span>
              <span class="role-desc">Истражувам, резервирам и зачувувам омилени</span>
            </label>
            <label class="role-option" :class="{ active: form.role === 'host' }">
              <input type="radio" v-model="form.role" value="host" hidden />
              <span class="role-icon">🏠</span>
              <span class="role-title">Домаќин</span>
              <span class="role-desc">Додавам сместувања, авантури, ресторани</span>
            </label>
          </div>
        </div>

        <div class="fg">
          <label>Име и презиме</label>
          <input v-model="form.name" type="text" required placeholder="Стефан Стефковски" />
        </div>

        <div class="fg">
          <label>Корисничко име</label>
          <input v-model="form.username" type="text" required placeholder="stefan123" minlength="3" />
        </div>

        <div class="fg">
          <label>E-mail</label>
          <input v-model="form.email" type="email" required placeholder="email@example.com" />
        </div>

        <div class="fg">
          <label>Лозинка</label>
          <input v-model="form.password" type="password" required placeholder="мин. 6 знаци" minlength="6" />
        </div>

        <p v-if="error" class="error">⚠️ {{ error }}</p>

        <button type="submit" :disabled="loading" class="btn-submit">
          {{ loading ? 'Се регистрирам...' : '✅ Создај профил' }}
        </button>
      </form>

      <div class="auth-footer">
        <p>Веќе имате профил? <RouterLink to="/login">Најави се</RouterLink></p>
      </div>
    </div>
  </div>
</template>

<script>
import { auth } from '../stores/auth'

export default {
  name: 'RegisterView',
  data() {
    return {
      form: { name: '', username: '', email: '', password: '', role: 'user' },
      loading: false,
      error: ''
    }
  },
  methods: {
    async submit() {
      this.error = ''
      this.loading = true
      try {
        await auth.register(this.form)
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
  display: flex; align-items: center; justify-content: center;
  background: var(--c-bg); padding: 2rem 1rem;
}
.auth-card {
  width: 100%; max-width: 480px;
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

.auth-form { display: flex; flex-direction: column; gap: 1rem; }
.fg { display: flex; flex-direction: column; }
.fg label {
  font-size: 0.85rem; font-weight: 700; color: var(--c-text);
  margin-bottom: 0.4rem;
}
.req { color: #c44; }

/* Role selector */
.role-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.7rem;
}
.role-option {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 1rem 0.7rem;
  border: 2px solid var(--c-border);
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s;
  background: var(--c-bg);
}
.role-option:hover { border-color: var(--c-primary-light); }
.role-option.active {
  background: linear-gradient(135deg, rgba(13,148,136,0.1), rgba(44,95,124,0.1));
  border-color: var(--c-primary);
  box-shadow: 0 4px 12px rgba(13,148,136,0.2);
}
.role-icon { font-size: 2rem; margin-bottom: 0.3rem; }
.role-title {
  font-weight: 700;
  color: var(--c-primary);
  font-size: 0.92rem;
  margin-bottom: 0.2rem;
}
.role-desc {
  font-size: 0.72rem;
  color: var(--c-text-muted);
  line-height: 1.3;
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
  color: white; border: none;
  padding: 1rem; border-radius: 10px;
  font-size: 1rem; font-weight: 700;
  cursor: pointer; margin-top: 0.5rem;
  transition: all 0.2s;
}
.btn-submit:hover:not(:disabled) {
  background: var(--c-accent);
  transform: translateY(-1px);
  box-shadow: 0 4px 14px rgba(13,148,136,0.4);
}
.btn-submit:disabled { opacity: 0.6; cursor: not-allowed; }

.error {
  background: #fde8e8; color: #c44;
  padding: 0.7rem 1rem; border-radius: 8px;
  margin: 0; font-size: 0.9rem;
}

.auth-footer { margin-top: 1.5rem; text-align: center; color: var(--c-text-muted); }
.auth-footer a { color: var(--c-primary); font-weight: 700; text-decoration: none; }
.auth-footer a:hover { color: var(--c-accent); }
</style>
