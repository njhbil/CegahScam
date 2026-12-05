# Deploy CegahScam ke VPS

Hasil akhirnya tiga container: `web` (frontend dan backend), `ai` (layanan AI), dan `caddy` (HTTPS otomatis).
Hanya `caddy` yang terbuka ke internet. AI tidak bisa diakses langsung dari luar.

Database akun memakai **SQLite**: satu file di volume `accounts`. Tidak ada server database yang perlu dipasang.

## 0. Yang dibutuhkan

- IP VPS, username, dan password atau SSH key.
- Domain yang DNS A record-nya mengarah ke IP VPS. Kalau domain lewat Cloudflare, matikan proxy (awan abu-abu) saat pertama kali supaya sertifikat bisa dibuat.
- Port 80 dan 443 terbuka di VPS.
- File `.env` milik AI dan `gtc_credentials.json` dari maintainer AI.

## 1. Push kode dari laptop

VPS mengambil kode dari GitHub, jadi perubahan di laptop harus sudah di-commit dan di-push.

## 2. Siapkan VPS (sekali saja)

```bash
ssh USER@IP_VPS
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker $USER && exit      # lalu ssh masuk lagi
mkdir ~/app && cd ~/app
git clone https://github.com/njhbil/CegahScam.git
git clone https://github.com/RiefkyMzha/ai-service.git
```

Kedua folder harus bersebelahan di `~/app`.

## 3. Isi rahasia

File ini tidak ada di Git. Buat langsung di VPS.

Token dipakai bersama oleh backend dan AI. Buat satu:

```bash
openssl rand -hex 32
```

`~/app/ai-service/.env` (salin dari `.env.example`):

```env
OPENROUTER_API_KEY=...
OPENROUTER_MODEL=...
CEGAHSCAM_API_TOKEN=token-dari-openssl
MOCK_MODE=false
```

Salin juga baris lain yang ada di `.env` AI di laptop, misalnya `HMAC_KEY`.

`~/app/CegahScam/server/.env`:

```env
AI_API_TOKEN=token-dari-openssl
AI_MINUTE_LIMIT=5
AI_DAILY_LIMIT=30
SUPPORT_PHONE=
SUPPORT_WHATSAPP=
SUPPORT_EMAIL=
SUPPORT_INSTAGRAM=
```

`~/app/CegahScam/deploy/.env`:

```env
DOMAIN=domain-kamu
```

Untuk cek nomor telepon, kirim kredensial GetContact dari laptop:

```bash
scp gtc_credentials.json USER@IP_VPS:~/app/ai-service/app/data/
```

## 4. Jalankan

```bash
cd ~/app/CegahScam/deploy
docker compose up -d --build
docker compose ps
docker compose logs -f web ai       # Ctrl+C untuk keluar
```

Buka `https://domain-kamu`. Cek `https://domain-kamu/api/health`, harus membalas `{"status":"ok"}`.

## Update setelah ada perubahan

```bash
cd ~/app/CegahScam && git pull
cd ~/app/ai-service && git pull
cd ~/app/CegahScam/deploy && docker compose up -d --build
```

## Backup database akun

```bash
cd ~/app/CegahScam/deploy
docker compose stop web
docker compose cp web:/data ./backup-$(date +%F)
docker compose start web
```

Jangan jalankan `docker compose down -v`. Opsi `-v` menghapus database.

## Kalau bermasalah

| Gejala | Cek |
|--------|-----|
| Sertifikat HTTPS gagal | DNS sudah ke IP VPS, port 80 dan 443 terbuka, `docker compose logs caddy` |
| Semua analisis gagal | `AI_API_TOKEN` sama persis dengan `CEGAHSCAM_API_TOKEN`, `docker compose logs ai` |
| Hanya cek nomor yang gagal | `gtc_credentials.json` ada dan sesinya belum kedaluwarsa |
| Login berhasil tapi langsung keluar | Pastikan dibuka lewat `https://`, bukan IP atau `http://` |
| 429 | Batas percobaan login atau batas harian AI. Hitungan reset saat `web` di-restart |

## Batasan yang perlu diketahui

- Profil, riwayat, dan foto bukti tersimpan di browser pengguna, jadi tidak ikut pindah ke perangkat lain.
- Kuota bulanan gratis masih dihitung di browser. Server hanya membatasi per menit dan per hari.
- Belum ada fitur lupa kata sandi (butuh layanan email).
- Teks Syarat dan Privasi masih berstatus draf. Bagian bertanda `[ ... ]` di `src/lib/legalContent.ts` harus diputuskan tim sebelum dibuka untuk publik.
