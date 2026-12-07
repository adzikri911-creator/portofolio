<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import { createClient } from '@libsql/client/web';

// Navigasi Tab
const currentTab = ref('Home');
const tabs = ['Home', 'About', 'Updates'];

// Data Server Rawside SAMP
const server = ref({
  name: 'RAWSIDE ROLEPLAY',
  status: 'Server Online 24/7',
  tagline: 'The Ultimate Indo Roleplay Experience — komunitas roleplay modern dengan sistem seimbang dan fitur eksklusif.',
  ip: 'play.rawside-samp.com:7777',
  discord: 'https://discord.gg/rawside',
  forum: 'https://rawside-samp.com',
  stats: [
    { label: 'SLOTS', value: '200' },
    { label: 'MODE', value: 'ROLEPLAY' },
    { label: 'VERSION', value: '0.3.7-R5' }
  ],
  updates: [
    'Sistem Ekonomi & Pekerjaan Baru',
    'Optimasi Ping & Anti-Lag Server',
    'Update Fitur Fraksi & Kepolisian',
    'Event Berhadiah Menarik Setiap Minggu'
  ]
});

// State Total Pengunjung (Turso)
const totalVisitors = ref('Memuat...');

// State Parallax
const scrollY = ref(0);
let parallaxLogged = false;

const handleScroll = () => {
  scrollY.value = window.scrollY;
  if (!parallaxLogged && scrollY.value > 20) {
    console.log('[VUE PARALLAX] Efek geser bento card aktif saat di-scroll.');
    parallaxLogged = true;
  }
};

// Koneksi & Pencatatan Pengunjung ke Turso
async function trackVisitorTurso() {
  const url = import.meta.env.VITE_TURSO_DATABASE_URL;
  const authToken = import.meta.env.VITE_TURSO_AUTH_TOKEN;

  if (!url) {
    console.warn('[TURSO DB] VITE_TURSO_DATABASE_URL belum diatur di .env');
    totalVisitors.value = '0';
    return;
  }

  try {
    const db = createClient({ url, authToken });

    await db.execute(`
      CREATE TABLE IF NOT EXISTS visitors (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_agent TEXT,
        visited_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await db.execute({
      sql: 'INSERT INTO visitors (user_agent) VALUES (?)',
      args: [navigator.userAgent.slice(0, 120)]
    });

    const res = await db.execute('SELECT COUNT(*) AS total FROM visitors');
    totalVisitors.value = res.rows[0].total;
    console.log(`[TURSO DB] Kunjungan tercatat. Total pengunjung: ${totalVisitors.value}`);
  } catch (err) {
    console.error('[TURSO DB ERROR] Gagal memproses data pengunjung:', err);
    totalVisitors.value = 'Error';
  }
}

// Fitur Salin IP
const copyIpAddress = () => {
  navigator.clipboard.writeText(server.value.ip).then(() => {
    console.log(`[VUE FITUR] IP Server berhasil disalin: ${server.value.ip}`);
    alert(`IP Server Rawside berhasil disalin: ${server.value.ip}`);
  }).catch((err) => {
    console.error('[VUE FITUR] Gagal menyalin IP:', err);
  });
};

// Log Interaksi Tab & Tombol
const selectTab = (tab) => {
  currentTab.value = tab;
  console.log(`[VUE NAVIGASI] Berpindah ke tab: ${tab}`);
};

const logAction = (label) => {
  console.log(`[VUE INTERAKSI] Pengunjung mengklik tombol: ${label}`);
};

onMounted(() => {
  console.log('%c[RAWSIDE VUE] Web portofolio Vue.js 3 berhasil dimuat.', 'color: #0E7490; font-weight: bold; font-size: 13px;');
  console.log('[VUE FITUR] Daftar fitur aktif:', server.value.stats.map(s => `${s.label}: ${s.value}`).join(' | '));
  window.addEventListener('scroll', handleScroll, { passive: true });
  trackVisitorTurso();
});

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll);
});
</script>

<template>
  <div class="page-wrapper">
    <!-- Floating Navigation Pill -->
    <div class="nav-pill-wrap">
      <nav class="nav-pill">
        <button
          v-for="tab in tabs"
          :key="tab"
          @click="selectTab(tab)"
          :class="['nav-item', { active: currentTab === tab }]"
        >
          {{ tab }}
        </button>
      </nav>
    </div>

    <div class="container">
      <!-- Profile Bento Card dengan Parallax -->
      <div
        class="profile-card"
        :style="{ transform: `translateY(${Math.min(scrollY, 500) * 0.08}px)` }"
      >
        <div class="avatar-wrap">
          <div class="avatar">{{ server.name.charAt(0) }}</div>
        </div>
        <h1 class="profile-name">{{ server.name }}</h1>
        <div class="status-badge">
          <span class="dot"></span>
          <span>{{ server.status }}</span>
        </div>
        <div class="social-row">
          <a :href="server.forum" target="_blank" class="social-btn" @click="logAction('Website')">Website</a>
          <a :href="server.discord" target="_blank" class="social-btn" @click="logAction('Discord')">Discord</a>
        </div>
      </div>

      <!-- Community Banner -->
      <a
        :href="server.discord"
        target="_blank"
        class="community-banner"
        @click="logAction('Community Banner')"
      >
        <div class="community-left">
          <div class="community-icon">DS</div>
          <div>
            <div class="community-title">Rawside Community</div>
            <div class="community-sub">Join Official Discord Server</div>
          </div>
        </div>
        <span class="arrow">→</span>
      </a>

      <!-- Bento Info Card dengan Parallax -->
      <div
        v-if="currentTab === 'Home' || currentTab === 'About'"
        class="bento-card"
        :style="{ transform: `translateY(${Math.min(scrollY, 500) * 0.04}px)` }"
      >
        <div class="bento-title">✦ Welcome to {{ server.name }}</div>
        <p class="bento-desc">{{ server.tagline }}</p>

        <div v-for="st in server.stats" :key="st.label" class="stat-box">
          <div class="stat-num">{{ st.value }}</div>
          <div class="stat-label">{{ st.label }}</div>
        </div>

        <!-- Total Pengunjung dari Turso -->
        <div class="stat-box visitor-box">
          <div class="stat-num">{{ totalVisitors }}</div>
          <div class="stat-label">TOTAL PENGUNJUNG WEBSITE</div>
        </div>

        <!-- IP SAMP Box -->
        <div class="ip-box">
          <div>
            <div class="ip-label">SERVER IP ADDRESS</div>
            <div class="ip-text">{{ server.ip }}</div>
          </div>
          <button class="copy-btn" @click="copyIpAddress">Salin IP</button>
        </div>
      </div>

      <!-- System Updates Card -->
      <div v-if="currentTab === 'Home' || currentTab === 'Updates'" class="bento-card">
        <div class="updates-title">Server Updates & Info</div>
        <ul class="update-list">
          <li v-for="(up, idx) in server.updates" :key="idx" class="update-item">
            {{ up }}
          </li>
        </ul>
      </div>

      <footer>
        © {{ new Date().getFullYear() }} {{ server.name }} — Powered by Vue.js & Turso.
      </footer>
    </div>
  </div>
</template>

<style>
/* TEMA WARNA: BIRU CYAN AGAK TUA (#0E7490) & PUTIH (#FFFFFF) */
:root {
  --cyan: #0E7490;
  --white: #FFFFFF;
}

* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
  font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
}

body {
  background-color: var(--cyan);
  color: var(--white);
  line-height: 1.6;
  overflow-x: hidden;
  padding-bottom: 48px;
}

.container {
  width: 100%;
  max-width: 500px;
  margin: 0 auto;
  padding: 0 16px;
}

/* Floating Navigation Pill */
.nav-pill-wrap {
  display: flex;
  justify-content: center;
  padding: 20px 0 14px;
  position: sticky;
  top: 0;
  z-index: 100;
  background-color: var(--cyan);
}

.nav-pill {
  background-color: var(--white);
  border: 2px solid var(--white);
  padding: 6px 10px;
  border-radius: 999px;
  display: flex;
  gap: 8px;
  align-items: center;
}

.nav-item {
  background: transparent;
  border: none;
  color: var(--cyan);
  font-size: 0.86rem;
  font-weight: 700;
  padding: 6px 14px;
  border-radius: 999px;
  cursor: pointer;
  transition: background-color 0.2s, color 0.2s;
}

.nav-item.active,
.nav-item:hover {
  background-color: var(--cyan);
  color: var(--white);
}

/* Profile Bento Card */
.profile-card {
  background-color: var(--white);
  color: var(--cyan);
  border: 2px solid var(--white);
  border-radius: 24px;
  padding: 32px 20px;
  text-align: center;
  margin-top: 12px;
  will-change: transform;
}

.avatar-wrap {
  width: 84px;
  height: 84px;
  margin: 0 auto 14px;
}

.avatar {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background-color: var(--cyan);
  color: var(--white);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2rem;
  font-weight: 800;
  border: 3px solid var(--cyan);
}

.profile-name {
  font-size: 1.45rem;
  font-weight: 800;
  margin-bottom: 6px;
}

.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-size: 0.85rem;
  font-weight: 700;
  margin-bottom: 20px;
}

.dot {
  width: 8px;
  height: 8px;
  background-color: var(--cyan);
  border-radius: 50%;
}

.social-row {
  display: flex;
  justify-content: center;
  gap: 12px;
}

.social-btn {
  background-color: var(--cyan);
  border: 2px solid var(--cyan);
  color: var(--white);
  padding: 9px 20px;
  border-radius: 12px;
  font-size: 0.88rem;
  font-weight: 700;
  text-decoration: none;
  transition: background-color 0.2s, color 0.2s;
}

.social-btn:hover {
  background-color: var(--white);
  color: var(--cyan);
}

/* Community Banner */
.community-banner {
  background-color: var(--white);
  color: var(--cyan);
  border: 2px solid var(--white);
  border-radius: 18px;
  padding: 16px 20px;
  margin-top: 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  text-decoration: none;
  transition: background-color 0.2s, color 0.2s;
}

.community-banner:hover {
  background-color: var(--cyan);
  color: var(--white);
}

.community-left {
  display: flex;
  align-items: center;
  gap: 14px;
}

.community-icon {
  width: 40px;
  height: 40px;
  background-color: var(--cyan);
  color: var(--white);
  border: 2px solid var(--cyan);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
}

.community-banner:hover .community-icon {
  background-color: var(--white);
  color: var(--cyan);
}

.community-title {
  font-weight: 800;
  font-size: 0.95rem;
}

.community-sub {
  font-size: 0.78rem;
  font-weight: 600;
}

.arrow {
  font-weight: 800;
  font-size: 1.1rem;
}

/* Bento Info Card */
.bento-card {
  background-color: var(--white);
  color: var(--cyan);
  border: 2px solid var(--white);
  border-radius: 22px;
  padding: 24px 20px;
  margin-top: 16px;
  will-change: transform;
}

.bento-title {
  font-size: 1.1rem;
  font-weight: 800;
  margin-bottom: 8px;
}

.bento-desc {
  font-size: 0.88rem;
  font-weight: 500;
  margin-bottom: 18px;
}

.stat-box {
  background-color: var(--cyan);
  color: var(--white);
  border: 2px solid var(--cyan);
  border-radius: 14px;
  padding: 14px;
  text-align: center;
  margin-bottom: 10px;
}

.stat-num {
  font-size: 1.3rem;
  font-weight: 800;
}

.stat-label {
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  margin-top: 2px;
}

/* IP Box */
.ip-box {
  background-color: var(--white);
  border: 2px dashed var(--cyan);
  border-radius: 14px;
  padding: 14px;
  margin-top: 14px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
}

.ip-label {
  font-size: 0.72rem;
  font-weight: 800;
}

.ip-text {
  font-family: monospace;
  font-size: 0.95rem;
  font-weight: 800;
}

.copy-btn {
  background-color: var(--cyan);
  color: var(--white);
  border: 2px solid var(--cyan);
  padding: 7px 14px;
  border-radius: 10px;
  font-size: 0.8rem;
  font-weight: 800;
  cursor: pointer;
  transition: background-color 0.2s, color 0.2s;
}

.copy-btn:hover {
  background-color: var(--white);
  color: var(--cyan);
}

/* Updates */
.updates-title {
  font-size: 0.85rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  margin-bottom: 12px;
}

.update-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.update-item {
  font-size: 0.88rem;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 8px;
}

.update-item::before {
  content: "•";
  font-weight: 800;
}

footer {
  text-align: center;
  padding: 28px 0 12px;
  color: var(--white);
  font-size: 0.8rem;
  font-weight: 700;
  margin-top: 24px;
}
</style>
