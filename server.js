const express = require('express');
const path = require('path');
const { createClient } = require('@libsql/client');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Inisialisasi Klien Turso (menggunakan environment variable atau lokal file fallback)
const db = createClient({
  url: process.env.TURSO_DATABASE_URL || 'file:local.db',
  authToken: process.env.TURSO_AUTH_TOKEN || '',
});

// Setup tabel visitor saat server pertama kali dinyalakan
async function initDatabase() {
  try {
    await db.execute(`
      CREATE TABLE IF NOT EXISTS visitors (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        ip TEXT,
        visited_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('[TURSO DB] Tabel visitors siap digunakan.');
  } catch (err) {
    console.error('[TURSO DB ERROR] Gagal inisialisasi tabel:', err);
  }
}
initDatabase();

// Data profil server Rawside
const serverData = {
  name: 'RAWSIDE ROLEPLAY',
  username: '@rawside_samp',
  status: 'Server Online',
  tagline: 'The Ultimate Indo Roleplay Experience',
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
};

app.get('/', async (req, res) => {
  const clientIp = req.headers['x-forwarded-for'] || req.socket.remoteAddress;

  try {
    // Catat kunjungan baru ke Turso setiap kali halaman dimuat
    await db.execute({
      sql: 'INSERT INTO visitors (ip) VALUES (?)',
      args: [clientIp]
    });

    // Ambil total pengunjung dari database
    const result = await db.execute('SELECT COUNT(*) as total FROM visitors');
    const totalVisitors = result.rows[0].total;

    console.log(`[RAWSIDE LOG] Kunjungan baru dari IP: ${clientIp} | Total Pengunjung: ${totalVisitors}`);

    // Render ke EJS dengan menyertakan totalVisitors
    res.render('index', { 
      server: serverData, 
      totalVisitors: totalVisitors 
    });
  } catch (err) {
    console.error('[TURSO ERROR] Gagal mencatat atau mengambil data pengunjung:', err);
    // Fallback jika database sedang gangguan agar web tetap terbuka
    res.render('index', { 
      server: serverData, 
      totalVisitors: '---' 
    });
  }
});

app.listen(PORT, () => {
  console.log('================================================');
  console.log(`Web Rawside SAMP aktif di http://localhost:${PORT}`);
  console.log('================================================');
});
