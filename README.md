# CegahScam

CegahScam adalah platform web untuk **mencegah, memeriksa, dan menangani penipuan online (scam/phishing)**. Pengguna bisa menganalisis nomor telepon, pesan chat, atau tangkapan layar yang mencurigakan, lalu mendapat skor risiko dan rekomendasi. Kalau sudah terlanjur jadi korban, tersedia alur darurat untuk kebocoran data dan kehilangan uang, lengkap dengan laporan yang bisa disalin atau diunduh.

> Dokumen ini khusus untuk aplikasi **CegahScam (frontend + backend Express)**. Layanan AI (FastAPI) berada di repository terpisah dan hanya diakses lewat backend.

---

## Daftar Isi

- [Fitur Utama](#fitur-utama)
- [Alur Pengguna](#alur-pengguna)
- [Teknologi](#teknologi)
- [Struktur Proyek](#struktur-proyek)
- [Menjalankan di Lokal](#menjalankan-di-lokal)
- [Konfigurasi Environment](#konfigurasi-environment)
- [Deploy](#deploy)
- [Endpoint API](#endpoint-api)
- [Halaman & Routing](#halaman--routing)
- [Komponen Reusable](#komponen-reusable)
- [Panduan Edit Cepat](#panduan-edit-cepat)
- [Aturan Gaya & Palet Warna](#aturan-gaya--palet-warna)
- [Troubleshooting](#troubleshooting)
- [Kontribusi](#kontribusi)
- [Catatan Penting](#catatan-penting)

---

## Fitur Utama

### 1. Beranda (`/`)
Landing page berisi pengenalan singkat, tombol aksi cepat ke **Analisis**, **Edukasi**, dan **Darurat**, section "Apakah kamu terkena penipuan?", FAQ, dan maskot interaktif.

### 2. Analisis (`/analysis`)
Pengguna memilih salah satu dari tiga jenis pemeriksaan, mengisi data, lalu melihat hasil analisis berbentuk **skor risiko** (rendah / sedang / tinggi).

| Jenis | Halaman form | Input |
| --- | --- | --- |
| Nomor telepon | `/analysis/phone` | `nomorTelepon` (10–15 digit, boleh diawali `+`) |
| Pesan chat | `/analysis/chat` | teks `pesan` (maks. 10.000 karakter) |
| Tangkapan layar | `/analysis/screenshot` | gambar bukti (`fileBukti`) |

Form analisis dan darurat hanya bisa dibuka setelah login (`RequireAuth`). Akun gratis mendapat **3 analisis dan 1 laporan darurat per bulan** (pergantian bulan mengikuti WIB); perbaikan laporan darurat tidak memakai kuota tetapi dibatasi 3 kali.

Hasil analisis ditampilkan di:
- `/analysis/resultphone`
- `/analysis/resultchat`
- `/analysis/resultscreenshot`

Isi halaman hasil: `RiskGauge` (skor), kategori risiko, alasan, rekomendasi, rekomendasi bank, kontak bantuan, dan tombol lanjut ke alur darurat.

### 3. Darurat (`/emergency`)
Untuk pengguna yang sudah menjadi korban. Ada dua kasus:

| Kasus | Form | Halaman laporan |
| --- | --- | --- |
| Kebocoran data / akun | `/emergency/data` | `/report/data` |
| Kehilangan uang / transfer penipuan | `/emergency/financial` | `/report/financial` |

Data yang dikirim:
- **Kebocoran data:** `jenisData`, `tanggalKejadian`, `kanalMedia`, `tindakanPelaku`, `detailKronologi`, `statusAkses`, `fileBukti`.
- **Finansial:** `jenisBank`, `kanalMedia`, `tanggalKejadian`, `tujuanTransaksi`, `namaInstitusi`, `nomorRekening`, `namaPemilikRekening`, `nominalKerugian`, `detailKronologi`, dan file bukti dengan nama field **`file`**.

Halaman laporan menampilkan ringkasan kronologi, langkah penanganan, dan kontak resmi. Ada tombol **Salin laporan** dan **Unduh PDF** (membuka print window browser).

### 4. Edukasi (`/education`)
Materi edukasi berisi penjelasan modus penipuan (impersonation, urgency, phishing, fake investment, dll.), contoh pola chat scam dalam carousel, dan glosarium istilah keamanan (OTP, phishing, deepfake, SIM swap, dan lainnya).

### 5. Halaman hasil & komponen pendukung
- `RiskGauge` menampilkan skor risiko dengan warna sesuai level.
- `LoadingOverlay` tampil saat proses analisis berjalan.
- `Robot` menampilkan maskot dengan animasi dan interaksi.
- `Navbar` + `Footer` dipakai di semua halaman.

### 6. Akun, profil, dan riwayat
- Daftar dan masuk dengan username + kata sandi (`/register`, `/login`) atau dengan akun Google.
- `/profile` untuk mengatur profil, mengganti kata sandi, dan menghapus akun.
- `/history` menampilkan riwayat analisis dan laporan darurat yang tersimpan di akun.

### 7. Paket & kuota (`/premium`)
Halaman rancangan paket (Gratis, Waspada, Siaga, Perisai). Paket berbayar masih berlabel "Segera hadir" dan pembayaran belum dibuka.

### 8. Pantauan admin (`/admin`)
Statistik pengguna dan aktivitas per akun. Hanya untuk email di `ADMIN_EMAILS` yang sudah masuk lewat Google.

### 9. Halaman legal
`/syarat-ketentuan` dan `/kebijakan-privasi`.

---

## Alur Pengguna

```
Analisis
/analysis
  ├─ Nomor telepon  → /analysis/phone       → /analysis/resultphone
  ├─ Pesan chat     → /analysis/chat        → /analysis/resultchat
  └─ Screenshot     → /analysis/screenshot  → /analysis/resultscreenshot
        │
        └─ tombol "Data saya bocor" / "Saya kehilangan uang"
              → /emergency/data atau /emergency/financial
                    → /report/data atau /report/financial

Darurat
/emergency
  ├─ Data bocor     → /emergency/data       → /report/data
  └─ Kehilangan uang→ /emergency/financial  → /report/financial
```

Hasil dari API diteruskan ke halaman hasil lewat `navigate(..., { state: { result } })`. Artinya **kalau halaman hasil di-refresh, tampilannya kosong** dan kembali ke tampilan default. Ringkasan hasilnya tetap bisa dilihat lagi di menu **Riwayat** (`/history`).

---

## Teknologi

| Bagian | Teknologi |
| --- | --- |
| Bahasa | TypeScript |
| Frontend | React 19, React Router 7 |
| Build tool | Vite 8 (dengan React Compiler) |
| Styling | Tailwind CSS 4 |
| Backend | Node.js 24, Express 5, Multer (upload file), CORS, `google-auth-library` (login Google) |
| Database | SQLite bawaan Node (`node:sqlite`), satu file di `DATA_DIR` |
| Notifikasi UI | SweetAlert2 |
| AI | Service FastAPI terpisah (diakses lewat backend, bukan dari browser) |
| Linting | ESLint + typescript-eslint |

---

## Struktur Proyek

```
CegahScam/
├─ public/                 # logo, favicon, robots.txt, sitemap.xml
├─ src/
│  ├─ assets/              # gambar per fitur (Analysis, Education, Emergency, Home, Icon, Login, Robots)
│  ├─ components/          # Navbar, Footer, Robot, RiskGauge, LoadingOverlay, komponen form & auth, dll.
│  ├─ context/             # AuthContext (status login)
│  ├─ hooks/               # useQuota, useQuotaGate, usePageTitle, useVisitCounter, dll.
│  ├─ lib/                 # api.ts (apiUrl), history, quota, profile, risk, laporan, data bank & wilayah
│  ├─ pages/
│  │  ├─ Home.tsx, Analysis.tsx, Emergency.tsx, Education.tsx
│  │  ├─ Analysis/         # Phone, Chat, Screenshot
│  │  ├─ ResultAnalysis/   # ResultPhone, ResultChat, ResultScreenshot
│  │  ├─ EmergencyCase/    # DataBreach, Financial
│  │  ├─ Report/           # EmergencyReportView (laporan data & finansial)
│  │  ├─ Login.tsx, Register.tsx, Profile.tsx, History.tsx
│  │  ├─ Premium.tsx, Admin.tsx, Legal.tsx, NotFound.tsx
│  ├─ utils/               # popup & alert auth
│  ├─ App.tsx              # routing + layout
│  ├─ App.css              # import Tailwind + style global & utility form
│  └─ main.tsx             # entry point + BrowserRouter
├─ server/                 # backend Express
│  ├─ src/
│  │  ├─ app.ts            # middleware & daftar route
│  │  ├─ server.ts         # entry point
│  │  ├─ controllers/      # analysis, emergency, auth, support
│  │  ├─ routes/           # analysis, emergency, auth, account, admin, support, visit
│  │  ├─ middleware/       # security, quota
│  │  └─ lib/              # db (SQLite), auth, google, ai, quota, history, admin, visits
│  ├─ ecosystem.config.cjs # konfigurasi pm2 untuk VPS
│  ├─ .env.example
│  └─ package.json
├─ deploy/                 # docker-compose.yml, nginx-vps.conf, .env.example
├─ Dockerfile              # image gabungan frontend + backend
├─ DEPLOY.md               # panduan deploy
├─ vercel.json             # header keamanan + rewrite /api ke backend VPS
├─ vite.config.ts          # proxy /api → localhost:3000
└─ package.json
```

---

## Menjalankan di Lokal

**Prasyarat:** Node.js 24+ dan npm.

### 1. Clone & install frontend

```bash
git clone https://github.com/njhbil/CegahScam.git
cd CegahScam
npm install
```

### 2. (Opsional) install backend

```bash
cd server
npm install
```

### 3. Siapkan environment

Frontend:

```bash
# dari folder root CegahScam
cp .env.example .env
# biarkan VITE_API_URL kosong untuk development lokal
```

Backend:

```bash
# dari folder server
cp .env.example .env
# lalu isi AI_SERVICE_URL dan AI_API_TOKEN
```

### 4. Jalankan

Buka dua terminal.

```bash
# terminal 1 — backend (port 3000)
cd server
npm run dev

# terminal 2 — frontend (port 5173)
npm run dev
```

Buka `http://localhost:5173`.

Selama `VITE_API_URL` kosong, request ke `/api/...` otomatis diproxy Vite ke `http://localhost:3000` (lihat `vite.config.ts`).

### 5. Script yang tersedia

| Perintah | Lokasi | Kegunaan |
| --- | --- | --- |
| `npm run dev` | root | Jalankan dev server Vite |
| `npm run build` | root | Type-check (`tsc -b`) + build produksi |
| `npm run preview` | root | Preview hasil build |
| `npm run lint` | root | Jalankan ESLint |
| `npm run dev` | `server/` | Jalankan backend dengan `tsx watch` |
| `npm run build` | `server/` | Compile backend dengan `tsc` ke `server/dist` |
| `npm start` | `server/` | Jalankan `dist/server.js` hasil build |

> Untuk pengembangan sehari-hari, cukup `npm run dev` di `server/`. `npm run build` + `npm start` dipakai kalau mau menjalankan versi ter-compile.

---

## Konfigurasi Environment

### Frontend (`CegahScam/.env`)

| Variabel | Contoh | Keterangan |
| --- | --- | --- |
| `VITE_API_URL` | `https://api.cegah-scam.njhbil.my.id` | Base URL backend. **Kosongkan** saat development lokal agar memakai proxy Vite. |

### Backend (`CegahScam/server/.env`)

| Variabel | Contoh | Keterangan |
| --- | --- | --- |
| `PORT` | `3000` | Port backend Express. |
| `CORS_ORIGIN` | `http://localhost:5173` | Origin frontend yang diizinkan. |
| `AI_SERVICE_URL` | `http://127.0.0.1:8000` | Alamat AI service (FastAPI). |
| `AI_API_TOKEN` | `isi-token-rahasia-di-sini` | Token yang sama dengan `CEGAHSCAM_API_TOKEN` di AI service. **Jangan ditaruh di frontend.** |
| `SUPPORT_PHONE`, `SUPPORT_WHATSAPP`, `SUPPORT_EMAIL`, `SUPPORT_INSTAGRAM` | (kosong) | Kontak customer service yang tampil di halaman hasil. Kosong = "belum tersedia". |
| `DATA_DIR` | `data` | Folder database SQLite (`cegahscam.db`). |
| `SEED_DEMO` | `false` | `true` hanya di komputer developer untuk membuat akun demo. |
| `TRUST_PROXY` | `1` | Jumlah proxy di depan server (Vercel lalu Nginx = 2). |
| `GOOGLE_CLIENT_ID` | (kosong) | Client ID login Google. Kosong = bawaan proyek. |
| `UNLIMITED_EMAILS` | (kosong) | Email akun tim tanpa batas kuota (dipisah koma), berlaku setelah masuk lewat Google. |
| `ADMIN_EMAILS` | (kosong) | Email yang boleh membuka `/admin`, harus masuk lewat Google. |
| `AI_MINUTE_LIMIT`, `AI_DAILY_LIMIT` | `5`, `30` | Batas pemanggilan AI per akun. |
| `API_MINUTE_LIMIT`, `AI_CONCURRENT_LIMIT`, `SIGNUP_HOURLY_LIMIT`, `AUTH_IP_LIMIT` | lihat `.env.example` | Pagar anti-spam (kosong = nilai bawaan). |
| `COOKIE_SECURE` | (tidak diisi) | Di produksi cookie sesi otomatis `secure`; isi `false` hanya bila belum memakai HTTPS. |
| `FRONTEND_DIR` | `/app/public` | Folder hasil build frontend yang disajikan Express (dipakai di Docker). |

> Jangan pernah commit file `.env`. Yang boleh masuk repo hanya `.env.example`.

---

## Endpoint API

Endpoint dengan upload berkas menerima `multipart/form-data`; analisis nomor telepon dan pesan chat memakai JSON.

### Analisis — `/api/analysis`

| Method | Path | Body | Keterangan |
| --- | --- | --- | --- |
| `POST` | `/api/analysis/phone` | JSON `{ "nomorTelepon": "0812..." }` | Validasi 10–15 digit. |
| `POST` | `/api/analysis/chat` | JSON `{ "pesan": "..." }` | Maks 10.000 karakter. |
| `POST` | `/api/analysis/screenshot` | `fileBukti` | File JPG/PNG/WEBP, maks 15 MB. |

Contoh respons analisis (dipakai halaman hasil):

```json
{
  "risk_score": 82,
  "risk_category": "Tinggi",
  "scam_type": "phishing",
  "reasons": ["..."],
  "recommendations": ["..."],
  "official_contact": { "name": "Bank ...", "phone": "..." }
}
```

### Darurat — `/api/emergency`

| Method | Path | Body | Keterangan |
| --- | --- | --- | --- |
| `POST` | `/api/emergency/data` | `jenisData`, `tanggalKejadian`, `kanalMedia`, `tindakanPelaku`, `detailKronologi`, `statusAkses`, `fileBukti` | Laporan kebocoran data. |
| `POST` | `/api/emergency/financial` | `jenisBank`, `kanalMedia`, `tanggalKejadian`, `tujuanTransaksi`, `namaInstitusi`, `nomorRekening`, `namaPemilikRekening`, `nominalKerugian`, `detailKronologi`, `file` | Laporan kehilangan uang. **Nama field file: `file`.** |

> Endpoint analisis dan darurat hanya meneruskan request ke AI service, wajib login, dan dibatasi kuota per akun.

### Lainnya

| Method | Path | Keterangan |
| --- | --- | --- |
| `GET` | `/api/health` | Cek server, membalas `{"status":"ok"}`. |
| `GET` | `/api/account/quota` | Sisa kuota akun yang login. |
| `GET`, `POST` | `/api/account/history` | Baca dan simpan riwayat. `POST /api/account/history/import` memindahkan riwayat lama dari browser. |
| `GET` | `/api/admin/stats`, `/api/admin/users/:id/activity` | Data halaman pantauan admin. |
| `GET` | `/api/support` | Kontak customer service dari env `SUPPORT_*`. |
| `POST` | `/api/visit` | Penghitung kunjungan. |

### Akun: `/api/auth`

| Method | Path | Body |
| --- | --- | --- |
| `POST` | `/api/auth/register` | `{ "username", "password" }` (minimal 8 karakter) |
| `POST` | `/api/auth/login` | `{ "username", "password" }` |
| `POST` | `/api/auth/logout` | |
| `GET` | `/api/auth/me` | |
| `POST` | `/api/auth/password` | `{ "currentPassword", "newPassword" }` |
| `DELETE` | `/api/auth/account` | |

Sesi memakai cookie `httpOnly`. Akun disimpan di SQLite (`server/data/cegahscam.db`). Login Google (`POST /api/auth/google`) butuh alamat web terdaftar di Authorized JavaScript origins pada Google Cloud. Akun demo hanya dibuat kalau `SEED_DEMO=true` di `server/.env` (komputer developer).

---

## Deploy

- **Vercel + VPS:** frontend di Vercel, `vercel.json` meneruskan `/api/*` ke backend di VPS (dijalankan pm2 lewat `server/ecosystem.config.cjs`). Langkah lengkapnya di [DEPLOY.md](DEPLOY.md).
- **Docker:** `Dockerfile` membangun frontend dan backend jadi satu image (Express menyajikan hasil build). `deploy/docker-compose.yml` menjalankannya bersama AI service dan Caddy (HTTPS). Salin `deploy/.env.example` ke `deploy/.env`, isi `DOMAIN`, lalu dari folder `deploy/`:

  ```bash
  docker compose up -d --build
  ```

  Compose mengharapkan repo `ai-service` berada di sebelah folder `CegahScam`.

---

## Halaman & Routing

Routing ada di `src/App.tsx` dan memakai `react-router-dom`.

| Route | Komponen | Fungsi |
| --- | --- | --- |
| `/` | `pages/Home.tsx` | Beranda |
| `/analysis` | `pages/Analysis.tsx` | Pilih jenis analisis |
| `/analysis/phone` | `pages/Analysis/Phone.tsx` | Form nomor telepon |
| `/analysis/chat` | `pages/Analysis/Chat.tsx` | Form pesan chat |
| `/analysis/screenshot` | `pages/Analysis/Screenshot.tsx` | Form tangkapan layar |
| `/analysis/resultphone` | `pages/ResultAnalysis/ResultPhone.tsx` | Hasil analisis nomor |
| `/analysis/resultchat` | `pages/ResultAnalysis/ResultChat.tsx` | Hasil analisis chat |
| `/analysis/resultscreenshot` | `pages/ResultAnalysis/ResultScreenshot.tsx` | Hasil analisis screenshot |
| `/emergency` | `pages/Emergency.tsx` | Pilih kasus darurat |
| `/emergency/data` | `pages/EmergencyCase/DataBreach.tsx` | Form kebocoran data |
| `/emergency/financial` | `pages/EmergencyCase/Financial.tsx` | Form kehilangan uang |
| `/report/data` | `pages/Report/EmergencyReportView.tsx` | Laporan kebocoran data |
| `/report/financial` | `pages/Report/EmergencyReportView.tsx` | Laporan kehilangan uang |
| `/education` | `pages/Education.tsx` | Materi edukasi |
| `*` | `pages/NotFound.tsx` | Halaman 404 |

`ScrollToTop` di `App.tsx` otomatis mengembalikan posisi scroll ke atas setiap pindah halaman.

---

## Komponen Reusable

| Komponen | Fungsi | Props penting |
| --- | --- | --- |
| `Navbar` | Navigasi responsif (desktop & mobile) | — |
| `Footer` | Footer global | — |
| `Robot` | Maskot dengan animasi `float`/`bob`/`sway` dan interaksi | `src`, `alt`, `motion`, `interactive`, `className` |
| `RiskGauge` | Gauge skor risiko | `value`, `size`, `colors` |
| `LoadingOverlay` | Overlay loading saat request AI | `message` |
| `AnalysisHook` | Hero + stepper 3 langkah halaman analisis | — |
| `EmergencyHook` | Hero + stepper 3 langkah halaman darurat | — |
| `CarouselEdu` | Carousel contoh chat scam | — |

Styling form (`.form-card`, `.form-input`, `.form-upload`, `.form-submit`, dll.) ada di `src/App.css`, jadi kalau mengubah tampilan form, cek file itu juga.

---

## Panduan Edit Cepat

### Mengubah teks atau konten
Teks hampir semuanya ditulis langsung di file halaman (`src/pages/...`). Cari kalimat yang ingin diganti, lalu edit. Tidak ada file terjemahan terpisah.

### Menambah halaman baru
1. Buat file di `src/pages/`, misalnya `src/pages/Faq.tsx`.
2. Daftarkan route di `src/App.tsx`:
   ```tsx
   <Route path="/faq" element={<Faq />} />
   ```
3. Kalau perlu muncul di navigasi, tambahkan ke array `links` di `src/components/Navbar.tsx`.

### Mengubah warna atau ukuran teks
Ikuti palet warna di bagian [Aturan Gaya & Palet Warna](#aturan-gaya--palet-warna). Warna dipakai lewat utility Tailwind arbitrer, misalnya `text-[#446685]` atau `bg-[#47a8e4]`.

Ukuran teks dan shadow mengikuti bagian [Aturan Gaya & Palet Warna](#aturan-gaya--palet-warna).

### Mengganti gambar
Taruh file baru di folder yang sesuai (`src/assets/<Fitur>/`), lalu ganti import di halaman terkait. Format yang sudah dipakai: `.webp`, `.png`, `.svg`.

### Menambah atau mengubah field form
Field form tersebar di tiga tempat — ubah ketiganya agar konsisten:
1. **UI form** di `src/pages/...` (input/textarea/radio).
2. **Pengiriman data** lewat `FormData` di halaman yang sama (`fd.append(...)`).
3. **Validasi & penerusan** di `server/src/controllers/...`.

Nama field harus sama persis antara frontend dan backend. Contoh yang mudah tertukar: laporan finansial memakai `file`, sedangkan laporan data memakai `fileBukti`.

### Batasan upload
- Format: **JPG, PNG, WEBP**
- Ukuran maksimal: **15 MB**
- Divalidasi di frontend (sebelum kirim) dan di backend (Multer).

---

## Aturan Gaya & Palet Warna

Acuan desain proyek:

**Palet warna**

| Warna | Hex | Pemakaian umum |
| --- | --- | --- |
| Biru tua | `#446685` | Judul, teks utama |
| Biru terang | `#3385FF` | Aksen, ikon aktif |
| Biru medium | `#52789A` | Tombol/ikon sekunder |
| Biru muda | `#A5C6FF` | Highlight, tombol upload |
| Hitam | `#111827` | Teks netral |
| Biru aksi | `#47a8e4` | Kartu & tombol utama (banyak dipakai di halaman) |

**Ukuran teks**

- Title / segment title: `text-[40px]`
- Subtitle / title tambahan: `text-[15px]`

**Shadow**

- Gunakan `shadow-lg` sampai `shadow-xl`.

Halaman-halaman juga memakai Tailwind responsif (`sm:`, `md:`, `lg:`, `xl:`) dan utility seperti `reveal`, `flex`, `grid`. Cek contoh di `src/pages/Home.tsx` untuk pola layout yang dipakai.

---

## Troubleshooting

| Masalah | Penyebab umum | Solusi |
| --- | --- | --- |
| Request API gagal / CORS error | `CORS_ORIGIN` backend tidak cocok dengan origin frontend | Samakan dengan `http://localhost:5173` atau domain frontend. |
| `fetch failed` / 500 dari backend | Backend atau AI service belum jalan | Jalankan `server` dan pastikan `AI_SERVICE_URL` benar. |
| Diarahkan ke halaman login | Form analisis dan darurat wajib login | Daftar atau masuk dulu. |
| Kuota habis | Akun gratis: 3 analisis dan 1 laporan darurat per bulan | Tunggu bulan berikutnya, atau tambahkan email tim ke `UNLIMITED_EMAILS` (pengembangan). |
| Analisis lama / timeout | AI service lambat (timeout 90 detik) | Cek log AI service, coba lagi. |
| Halaman hasil kosong setelah refresh | Hasil dikirim lewat `location.state` | Kembali ke form dan ulangi analisis. |
| `npm run build` gagal | Error TypeScript | Jalankan `npm run build` dan baca error pertama yang muncul. |
| Upload ditolak | Format bukan JPG/PNG/WEBP atau > 15 MB | Kompres/ganti file. |

---

## Kontribusi

1. Clone repo dan buat branch baru:
   ```bash
   git switch -c feat/nama-fitur
   ```
2. Kerjakan perubahan. Sebelum commit, pastikan build bersih:
   ```bash
   npm run build
   npm run lint
   ```
3. Commit dengan pesan yang jelas (contoh: `feat(analysis): tambah validasi nomor telepon`).
4. Push branch, lalu buka **Pull Request** ke `main` dengan deskripsi perubahan.

Branch `main` dilindungi — perubahan sebaiknya masuk lewat Pull Request, bukan push langsung.

---

## Catatan Penting

- **Jangan commit `.env`** atau token AI. Simpan token hanya di backend.
- Server menyimpan akun, riwayat analisis dan laporan, serta pemakaian kuota bulanan. Profil dan foto bukti tersimpan di perangkat pengguna.
- Refresh halaman hasil akan mengosongkannya; riwayatnya tetap ada di menu Riwayat.
- Semua gambar/ilustrasi ada di `src/assets/`. Sebelum menambah gambar besar, kompres dulu agar build tetap ringan.
- `vite.config.ts` mengizinkan host `cegah-scam.njhbil.my.id`. Kalau deploy ke domain lain, tambahkan domain itu ke `server.allowedHosts`.
