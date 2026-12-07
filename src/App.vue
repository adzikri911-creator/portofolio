<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import { createClient } from '@libsql/client/web';

// Navigasi Tab
const currentTab = ref('Home');
const tabs = ['Home', 'About', 'Updates'];

// Data khusus server Rawside SAMP (Sesuai input terbaru)
const server = ref({
  name: 'RAWSIDE ROLEPLAY',
  username: '@rawside_samp',
  status: 'Server Online 24/7',
  tagline: 'Server kami menggunakan CEF karena itu kalian harus punya client yang support CEF, bisa di download di discord kami.',
  ip: 'play.rawside-samp.com:7777',
  discord: 'https://discord.gg/v4xeBRqff',
  forum: 'https://rawside-samp.com',
  stats: [
    { label: 'SLOTS', value: '180' },
    { label: 'MODE', value: 'ROLEPLAY' },
    { label: 'VERSION', value: 'V2' }
  ],
  updates: [
    'Wajib menggunakan client support CEF',
    'Download client pendukung via Discord',
    'Sistem Ekonomi & Pekerjaan Baru',
    'Optimasi Ping & Anti-Lag Server'
  ]
});

// State Total Pengunjung (Turso)
const totalVisitors = ref('...');

// State Parallax
const scrollY = ref(0);
let parallaxLogged = false;

const handleScroll = () => {
  scrollY.value = window.scrollY;
  if (!parallaxLogged && scrollY.value > 20) {
    console.log('[PARALLAX] Efek geser bento card aktif saat di-scroll.');
    parallaxLogged = true;
  }
};

// Koneksi Turso untuk Total Pengunjung
async function trackVisitorTurso() {
  const url = import.meta.env.VITE_TURSO_DATABASE_URL;
  const authToken = import.meta.env.VITE_TURSO_AUTH_TOKEN;

  if (!url) {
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
  } catch (err) {
    console.error('[TURSO ERROR]:', err);
    totalVisitors.value = 'N/A';
  }
}

// Fitur Salin IP
const copyIpAddress = () => {
  navigator.clipboard.writeText(server.value.ip).then(() => {
    alert(`IP Server Rawside berhasil disalin: ${server.value.ip}`);
  });
};

const selectTab = (tab) => {
  currentTab.value = tab;
};

const logAction = (label) => {
  console.log(`[INTERAKSI] Klik: ${label}`);
};

onMounted(() => {
  window.addEventListener('scroll', handleScroll, { passive: true });
  trackVisitorTurso();
});

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll);
});
</script>

<template>
  <div class="page-wrapper">
    <!-- Floating Navigation Pill (Ala Foto) -->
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
      <!-- Profile Bento Card (Parallax) -->
      <div
        class="profile-card"
        :style="{ transform: `translateY(${Math.min(scrollY, 500) * 0.06}px)` }"
      >
        <div class="avatar-wrap">
          <div class="avatar">R</div>
        </div>
        <h1 class="profile-name">{{ server.name }}</h1>
        <div class="status-badge">
          <span class="dot"></span>
          <span>{{ server.username }}</span>
        </div>
        <div class="social-row">
          <a :href="server.forum" target="_blank" class="social-btn" @click="logAction('Website')">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path></svg>
          </a>
          <a :href="server.discord" target="_blank" class="social-btn" @click="logAction('Discord')">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6h0a8.5 8.5 0 0 0-7-3v2.2M6 6h0a8.5 8.5 0 0 1 7 3v-2.2M6 18h12M9 12h.01M15 12h.01"></path></svg>
          </a>
        </div>
      </div>

      <!-- Community Banner (Ala Foto) -->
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
            <div class="community-sub">Join Official Discord</div>
          </div>
        </div>
        <span class="arrow">→</span>
      </a>

      <!-- Welcome Bento Card (Parallax) -->
      <div
        v-if="currentTab === 'Home' || currentTab === 'About'"
        class="bento-card"
        :style="{ transform: `translateY(${Math.min(scrollY, 500) * 0.03}px)` }"
      >
        <div class="bento-title">✦ Welcome to Rawside Space</div>
        <p class="bento-desc">{{ server.tagline }}</p>

        <div v-for="st in server.stats" :key="st.label" class="stat-box">
          <div class="stat-num">{{ st.value }}</div>
          <div class="stat-label">{{ st.label }}</div>
        </div>

        <!-- Total Pengunjung Turso -->
        <div class="stat-box">
          <div class="stat-num">{{ totalVisitors }}</div>
          <div class="stat-label">TOTAL KUNJUNGAN WEBSITE</div>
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

      <!-- System Updates Card (Ala Foto) -->
      <div v-if="currentTab === 'Home' || currentTab === 'Updates'" class="bento-card">
        <div class="updates-title">SYSTEM UPDATES</div>
        <ul class="update-list">
          <li v-for="(up, idx) in server.updates" :key="idx" class="update-item">
            {{ up }}
          </li>
        </ul>
      </div>

      <footer>
        © 2026 Rawside Archive — Roleplay & Server Space. All rights reserved.
      </footer>
    </div>
  </div>
</template>

<style>
:root {
  --bg: #090d16;
  --card-bg: #111827;
  --card-hover: #162032;
  --cyan: #0E7490;
  --cyan-light: #22d3ee;
  --white: #FFFFFF;
  --muted: #94a3b8;
  --border: rgba(255, 255, 255, 0.08);
}

* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
  font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
}

body {
  background-color: var(--bg);
  color: var(--white);
  line-height: 1.6;
  overflow-x: hidden;
  padding-bottom: 48px;
}

.container {
  width: 100%;
  max-width: 480px;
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
  background: rgba(9, 13, 22, 0.85);
  backdrop-filter: blur(10px);
}

.nav-pill {
  background-color: var(--card-bg);
  border: 1px solid var(--border);
  padding: 6px 10px;
  border-radius: 999px;
  display: flex;
  gap: 8px;
  align-items: center;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
}

.nav-item {
  background: transparent;
  border: none;
  color: var(--muted);
  font-size: 0.85rem;
  font-weight: 600;
  padding: 6px 14px;
  border-radius: 999px;
  cursor: pointer;
  transition: all 0.2s;
}

.nav-item.active,
.nav-item:hover {
  background-color: var(--card-hover);
  color: var(--white);
  border: 1px solid var(--border);
}

/* Profile Bento Card */
.profile-card {
  background-color: var(--card-bg);
  border: 1px solid var(--border);
  border-radius: 24px;
  padding: 32px 20px;
  text-align: center;
  margin-top: 12px;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.5);
  will-change: transform;
}

.avatar-wrap {
  width: 80px;
  height: 80px;
  margin: 0 auto 16px;
}

.avatar {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--cyan), var(--cyan-light));
  color: var(--white);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2rem;
  font-weight: 800;
  border: 2px solid rgba(255, 255, 255, 0.2);
  box-shadow: 0 0 20px rgba(14, 116, 144, 0.4);
}

.profile-name {
  font-size: 1.4rem;
  font-weight: 800;
  letter-spacing: -0.02em;
  margin-bottom: 6px;
}

.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.85rem;
  color: var(--muted);
  margin-bottom: 20px;
}

.dot {
  width: 8px;
  height: 8px;
  background-color: #22c55e;
  border-radius: 50%;
  box-shadow: 0 0 8px #22c55e;
}

.social-row {
  display: flex;
  justify-content: center;
  gap: 10px;
}

.social-btn {
  background-color: var(--bg);
  border: 1px solid var(--border);
  color: var(--white);
  padding: 10px 22px;
  border-radius: 12px;
  font-size: 0.88rem;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  text-decoration: none;
  transition: all 0.2s;
}

.social-btn:hover {
  background-color: var(--card-hover);
  border-color: var(--cyan);
}

/* Community Banner */
.community-banner {
  background-color: var(--card-bg);
  border: 1px solid var(--border);
  border-radius: 16px;
  padding: 16px 20px;
  margin-top: 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  text-decoration: none;
  color: var(--white);
  transition: all 0.2s;
}

.community-banner:hover {
  background-color: var(--card-hover);
  border-color: var(--cyan);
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
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
}

.community-title {
  font-weight: 700;
  font-size: 0.95rem;
}

.community-sub {
  font-size: 0.78rem;
  color: var(--muted);
}

.arrow {
  color: var(--muted);
  font-weight: 600;
}

/* Bento Info Card */
.bento-card {
  background-color: var(--card-bg);
  border: 1px solid var(--border);
  border-radius: 20px;
  padding: 24px 20px;
  margin-top: 16px;
  will-change: transform;
}

.bento-title {
  font-size: 1.05rem;
  font-weight: 800;
  margin-bottom: 8px;
}

.bento-desc {
  color: var(--muted);
  font-size: 0.88rem;
  margin-bottom: 20px;
  line-height: 1.5;
}

.stat-box {
  background-color: var(--bg);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 14px;
  text-align: center;
  margin-bottom: 10px;
  transition: border-color 0.2s;
}

.stat-box:hover {
  border-color: var(--cyan);
}

.stat-num {
  font-size: 1.25rem;
  font-weight: 800;
  color: var(--white);
}

.stat-label {
  font-size: 0.72rem;
  color: var(--muted);
  letter-spacing: 0.05em;
  margin-top: 2px;
}

/* IP Box */
.ip-box {
  background-color: var(--bg);
  border: 1px dashed var(--cyan);
  border-radius: 12px;
  padding: 14px;
  margin-top: 14px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.ip-label {
  font-size: 0.7rem;
  color: var(--muted);
}

.ip-text {
  font-family: monospace;
  font-size: 0.92rem;
  font-weight: 700;
  color: var(--cyan-light);
}

.copy-btn {
  background-color: var(--cyan);
  color: var(--white);
  border: none;
  padding: 6px 12px;
  border-radius: 8px;
  font-size: 0.78rem;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.2s;
}

.copy-btn:hover {
  background-color: var(--cyan-light);
  color: var(--bg);
}

/* Updates */
.updates-title {
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--muted);
  margin-bottom: 12px;
}

.update-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.update-item {
  font-size: 0.86rem;
  color: var(--muted);
  display: flex;
  align-items: center;
  gap: 8px;
}

.update-item::before {
  content: "•";
  color: var(--cyan-light);
  font-weight: bold;
}

footer {
  text-align: center;
  padding: 32px 0 16px;
  color: var(--muted);
  font-size: 0.8rem;
  border-top: 1px solid var(--border);
  margin-top: 32px;
}
</style>
