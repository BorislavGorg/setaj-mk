<template>
  <div class="container">
    <RouterLink to="/listings" class="back">← Назад</RouterLink>
    <h2>Резервација</h2>

    <div v-if="sent" class="success">
      ✅ Вашата резервација е испратена! Ќе бидете контактирани наскоро.
    </div>

    <form v-else @submit.prevent="submit" class="form">
      <div class="form-group">
        <label>Име и Презиме</label>
        <input v-model="form.name" type="text" required placeholder="Вашето име" />
      </div>
      <div class="form-group">
        <label>Е-маил</label>
        <input v-model="form.email" type="email" required placeholder="vas@email.com" />
      </div>
      <div class="form-group">
        <label>Телефон</label>
        <input v-model="form.phone" type="text" placeholder="+389..." />
      </div>
      <div class="form-group">
        <label>Датум од</label>
        <input v-model="form.dateFrom" type="date" required />
      </div>
      <div class="form-group">
        <label>Датум до</label>
        <input v-model="form.dateTo" type="date" required />
      </div>
      <div class="form-group">
        <label>Порака</label>
        <textarea v-model="form.message" rows="4" placeholder="Дополнителни барања..."></textarea>
      </div>
      <button type="submit" class="btn-submit">Испрати Резервација</button>
    </form>
  </div>
</template>

<script>
export default {
  data() {
    return {
      sent: false,
      form: { name: '', email: '', phone: '', dateFrom: '', dateTo: '', message: '' }
    }
  },
  methods: {
    async submit() {
      await fetch('http://localhost:3000/api/booking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...this.form, listingId: this.$route.params.id })
      })
      this.sent = true
    }
  }
}
</script>

<style scoped>
.container { max-width: 600px; margin: 2rem auto; padding: 0 1rem; }
.back { color: #2c7a4b; text-decoration: none; display: block; margin-bottom: 1rem; }
h2 { margin-bottom: 1.5rem; color: #333; }
.form { background: white; padding: 2rem; border-radius: 10px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
.form-group { margin-bottom: 1.2rem; }
.form-group label { display: block; margin-bottom: 0.4rem; font-weight: 600; color: #444; }
.form-group input, .form-group textarea {
  width: 100%;
  padding: 0.7rem;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 1rem;
}
.form-group input:focus, .form-group textarea:focus { border-color: #2c7a4b; outline: none; }
.btn-submit {
  width: 100%;
  background: #2c7a4b;
  color: white;
  padding: 0.9rem;
  border: none;
  border-radius: 8px;
  font-size: 1.1rem;
  cursor: pointer;
}
.btn-submit:hover { background: #1e5c38; }
.success { background: #d4edda; color: #155724; padding: 1.5rem; border-radius: 10px; text-align: center; font-size: 1.1rem; }
</style>