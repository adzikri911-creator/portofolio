const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Data khusus server GTA SAMP Rawside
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

app.get('/', (req, res) => {
  console.log(`[RAWSIDE LOG] Halaman diakses dari IP: ${req.ip}`);
  console.log(`[RAWSIDE LOG] Menampilkan profil server GTA SAMP Rawside.`);
  res.render('index', { server: serverData });
});

app.listen(PORT, () => {
  console.log('================================================');
  console.log(`Web Rawside SAMP aktif di http://localhost:${PORT}`);
  console.log('================================================');
});
