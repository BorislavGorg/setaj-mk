<template>
  <div class="about">
    <div class="banner">
      <svg class="banner-deco" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 200" preserveAspectRatio="none">
        <circle cx="200" cy="60" r="3" fill="rgba(255,255,255,0.4)"/>
        <circle cx="350" cy="120" r="2" fill="rgba(255,255,255,0.3)"/>
        <circle cx="500" cy="50" r="3" fill="rgba(255,255,255,0.35)"/>
        <circle cx="700" cy="100" r="2.5" fill="rgba(255,255,255,0.3)"/>
        <circle cx="900" cy="70" r="3" fill="rgba(255,255,255,0.4)"/>
        <circle cx="1100" cy="130" r="2" fill="rgba(255,255,255,0.3)"/>
        <circle cx="1300" cy="80" r="3" fill="rgba(255,255,255,0.35)"/>
        <path d="M180,60 L350,120 L500,50 L700,100 L900,70 L1100,130 L1300,80"
              fill="none" stroke="rgba(255,255,255,0.18)" stroke-width="1.5" stroke-dasharray="3 6"/>
      </svg>
      <div class="banner-content">
        <span class="banner-label">💚 НАШАТА ПРИКАЗНА</span>
        <h2 class="banner-title">За Шетај.мк</h2>
        <p class="banner-slogan">Поврзуваме патници со автентична Македонија</p>
      </div>
      <svg class="banner-wave" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 60" preserveAspectRatio="none">
        <path d="M0,30 C360,55 720,5 1080,30 C1260,42 1380,18 1440,30 L1440,60 L0,60 Z" fill="var(--c-bg)"/>
      </svg>
    </div>

    <div class="container">
      <div class="card">
        <h2>Нашата мисија</h2>
        <p>
          Платформата <strong>Рурален Туризам МК</strong> е создадена со цел да ги поврзе домаќините
          од руралните средини на Македонија со посетители кои сакаат да доживеат автентично искуство
          далеку од градската врева.
        </p>
        <p>
          Веруваме дека македонските села, планини и природа имаат огромен потенцијал за развој на
          одржлив туризам. Преку нашата платформа, лесно можете да најдете и резервирате уникатни
          сместувања — од традиционални дрвени куќички до луксузни вили со базен.
        </p>
      </div>

      <div class="features">
        <div class="feature">
          <div class="feature-icon">🌿</div>
          <h3>Природа и Спокој</h3>
          <p>Откријте ги најубавите кутови на Македонија, далеку од градската гужва.</p>
        </div>
        <div class="feature">
          <div class="feature-icon">🏡</div>
          <h3>Автентично искуство</h3>
          <p>Престој кај локални домаќини, домашна храна и традиционални активности.</p>
        </div>
        <div class="feature">
          <div class="feature-icon">💚</div>
          <h3>Поддршка за локалните</h3>
          <p>Со секоја резервација директно помагате во развој на руралните заедници.</p>
        </div>
        <div class="feature">
          <div class="feature-icon">🔒</div>
          <h3>Безбедно резервирање</h3>
          <p>Сите домаќини се верификувани, а вашите податоци остануваат приватни.</p>
        </div>
      </div>

      <div class="card cta-card">
        <h2>Имате сместување?</h2>
        <p>Придружете ни се како домаќин и започнете да изнајмувате денес!</p>
        <RouterLink to="/add" class="btn-cta">➕ Додај Сместување</RouterLink>
      </div>

      <div class="card">
        <h2>📞 Контакт</h2>
        <p><strong>Email:</strong> contact@ruralenturizam.mk</p>
        <p><strong>Телефон:</strong> +389 70 000 000</p>
        <p><strong>Адреса:</strong> Скопје, Македонија</p>
      </div>
    </div>
  </div>
</template>

<script>
export default { name: 'AboutView' }
</script>

<style scoped>
.about { min-height: 100vh; background: var(--c-bg); }

/* ── Минималистички банер ── */
.banner {
  position: relative;
  width: 100%;
  background: linear-gradient(135deg,
    var(--c-primary) 0%,
    var(--c-primary-light) 60%,
    var(--c-accent) 100%);
  padding: 3.5rem 10% 4.5rem;
  overflow: hidden;
}
.banner-deco { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
.banner-wave { position: absolute; bottom: -1px; left: 0; width: 100%; height: 60px; pointer-events: none; z-index: 2; }
.banner-content { position: relative; z-index: 3; text-align: center; }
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
  margin-bottom: 1.2rem;
}
.banner-title {
  font-size: 2.8rem;
  color: white;
  margin: 0 0 0.7rem;
  font-family: 'Georgia', serif;
  font-weight: 700;
  letter-spacing: 0.5px;
  text-shadow: 0 2px 12px rgba(0,0,0,0.25);
  line-height: 1.1;
}
.banner-slogan {
  color: rgba(255,255,255,0.95);
  font-size: 1.15rem;
  margin: 0;
  font-style: italic;
  text-shadow: 0 1px 8px rgba(0,0,0,0.2);
}

.container { max-width: 1100px; margin: 0 auto; padding: 2rem; }
.card {
  background: var(--c-card);
  border: 1px solid var(--c-border);
  border-radius: 14px;
  padding: 2rem;
  margin-bottom: 1.5rem;
  box-shadow: var(--shadow-sm);
}
.card h2 { color: var(--c-primary); margin-bottom: 1rem; font-size: 1.4rem; font-family: 'Georgia', serif; }
.card p { color: var(--c-text); line-height: 1.7; margin-bottom: 0.7rem; }

.features {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1.2rem;
  margin-bottom: 1.5rem;
}
.feature {
  background: var(--c-card);
  border: 1px solid var(--c-border);
  border-radius: 14px;
  padding: 1.5rem;
  text-align: center;
  box-shadow: var(--shadow-sm);
  transition: transform 0.2s;
}
.feature:hover { transform: translateY(-3px); box-shadow: var(--shadow-md); }
.feature-icon { font-size: 2.5rem; margin-bottom: 0.7rem; }
.feature h3 { color: var(--c-primary); margin-bottom: 0.5rem; font-size: 1.1rem; font-family: 'Georgia', serif; }
.feature p { color: var(--c-text-muted); font-size: 0.93rem; line-height: 1.5; }

.cta-card { text-align: center; background: linear-gradient(135deg, var(--c-bg-soft), var(--c-bg)); }
.btn-cta {
  display: inline-block;
  background: var(--c-accent);
  color: white;
  padding: 0.9rem 2rem;
  border-radius: 30px;
  text-decoration: none;
  font-weight: 600;
  margin-top: 1rem;
  transition: all 0.2s;
  box-shadow: 0 4px 12px rgba(196,123,60,0.3);
}
.btn-cta:hover { background: var(--c-accent-dark); transform: translateY(-2px); }

@media (max-width: 700px) {
  .features { grid-template-columns: 1fr; }
  .hero h1 { font-size: 2rem; }
}
</style>
