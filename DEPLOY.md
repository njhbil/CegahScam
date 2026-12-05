# Deploy CegahScam

```
Browser ──https──> Vercel (frontend)
                     │ /api/*  (vercel.json)
                     ▼
                   VPS: Nginx :80
                     └──> backend 127.0.0.1:5020 (pm2: rotibuaya-api)
                             └──> AI 127.0.0.1:8020 (pm2: rotibuaya-ai)
```

Database akun memakai SQLite: satu file di `~/cegahscam-data`.
VPS dipakai bersama, jadi semua dipasang di folder akunmu tanpa `apt` dan tanpa Docker.

Prasyarat yang sudah selesai: Node 24 lewat nvm, pm2, repo di `~/CegahScam`, file `~/CegahScam/server/.env`,
dan izin `sudo` untuk menyalin konfigurasi Nginx.

## 1. Update backend (di VPS)

```bash
cd ~/CegahScam
git checkout -- server/package-lock.json
git sparse-checkout set server deploy
git pull
cd server
npm ci
npm run build
grep -q '^TRUST_PROXY=' .env || printf '\nTRUST_PROXY=2\n' >> .env
pm2 delete rotibuaya-api
pm2 start ecosystem.config.cjs --only rotibuaya-api
pm2 save
curl -s http://127.0.0.1:5020/api/health
```

Harus membalas `{"status":"ok"}`. File `ecosystem.config.cjs` menyalakan mode produksi,
jadi jalankan backend selalu lewat file itu.

## 2. Batas upload Nginx (di VPS)

```bash
cp ~/CegahScam/deploy/nginx-vps.conf ~/rotibuaya.conf
sudo /usr/bin/cp /home/rotibuaya/rotibuaya.conf /etc/nginx/sites-enabled/rotibuaya
sudo /usr/sbin/nginx -t && sudo /usr/bin/systemctl reload nginx
```

Kalau `nginx -t` gagal dan menyebut file `rotibuaya`, segera perbaiki atau kabari admin.

## 3. Pasang layanan AI

### 3a. Ambil kode dan library (di VPS)

```bash
ss -ltn | grep 8020      # harus kosong
curl -LsSf https://astral.sh/uv/install.sh | sh
source $HOME/.local/bin/env
cd ~
git clone https://github.com/RiefkyMzha/ai-service.git
cd ai-service
uv venv --python 3.11 venv
uv pip install --python venv/bin/python -r requirements.txt
```

`uv` memasang Python 3.11 khusus untuk akunmu, tanpa `sudo`.

### 3b. Kirim file rahasia (di PowerShell laptop, dari folder `ai-service`)

```powershell
scp .env rotibuaya@43.159.36.105:~/ai-service/.env
scp app/data/gtc_credentials.json rotibuaya@43.159.36.105:~/ai-service/app/data/
```

### 3c. Samakan token (di VPS)

```bash
cd ~/ai-service
sed -i '/^HMAC_KEY/d' .env
TOKEN=$(openssl rand -hex 32)
sed -i "s/^CEGAHSCAM_API_TOKEN=.*/CEGAHSCAM_API_TOKEN=$TOKEN/" .env
sed -i "s/^AI_API_TOKEN=.*/AI_API_TOKEN=$TOKEN/" ~/CegahScam/server/.env
sed -i "s#^AI_SERVICE_URL=.*#AI_SERVICE_URL=http://127.0.0.1:8020#" ~/CegahScam/server/.env
chmod 600 .env app/data/gtc_credentials.json
unset TOKEN
```

Baris `HMAC_KEY` harus dihapus: kode AI di GitHub belum mengenalnya dan akan gagal menyala.

### 3d. Jalankan

```bash
cd ~/CegahScam/server
pm2 start ecosystem.config.cjs --only rotibuaya-ai
pm2 restart rotibuaya-api
pm2 save
sleep 5; pm2 status
pm2 logs rotibuaya-ai --lines 20 --nostream
curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:8020/docs   # harus 200
```

## 4. Hidup lagi setelah VPS restart

```bash
(crontab -l 2>/dev/null; echo "@reboot bash -lc 'source \$HOME/.nvm/nvm.sh && pm2 resurrect'") | crontab -
crontab -l
```

## 5. Frontend (Vercel)

`vercel.json` meneruskan `/api/*` ke VPS. Vercel deploy otomatis setiap push ke `main`.
Cek `https://cegah-scam.vercel.app/api/health`, harus membalas `{"status":"ok"}`.

## 6. HTTPS (butuh admin VPS)

Selama `vercel.json` masih memakai `http://`, kata sandi dikirim tanpa enkripsi dari Vercel ke VPS.
Pakai data dummy dulu. Minta admin memasang sertifikat (certbot) untuk
`cegahscam.43.159.36.105.nip.io`, lalu ganti `http://` di `vercel.json` menjadi `https://`.

Setelah certbot terpasang, jangan jalankan lagi langkah 2: salinan itu menimpa pengaturan HTTPS.

## Update setelah ada perubahan

```bash
cd ~/CegahScam && git pull && cd server && npm ci && npm run build && pm2 restart rotibuaya-api
cd ~/ai-service && git pull && uv pip install --python venv/bin/python -r requirements.txt && pm2 restart rotibuaya-ai
```

## Backup database akun

```bash
pm2 stop rotibuaya-api
cp -r ~/cegahscam-data ~/backup-data-$(date +%F)
pm2 start rotibuaya-api
```

## Kalau bermasalah

| Gejala | Cek |
|--------|-----|
| Backend mati | `pm2 logs rotibuaya-api --lines 30 --nostream` |
| `AI_API_TOKEN belum diisi` | Isi `server/.env`, ulangi langkah 3c |
| Semua analisis gagal | `pm2 logs rotibuaya-ai`, token di kedua `.env` harus sama |
| AI gagal menyala, `Extra inputs are not permitted` | Ada variabel asing di `.env` AI, misalnya `HMAC_KEY` |
| Hanya cek nomor yang gagal | `gtc_credentials.json` ada dan sesinya belum kedaluwarsa |
| `/api` di Vercel 404 | `vercel.json` belum di-push |
| 413 saat upload | Ulangi langkah 2 |
| 429 | Batas percobaan login atau batas AI. Reset saat backend di-restart |

## Alternatif: VPS dengan akses penuh

`Dockerfile` dan `deploy/docker-compose.yml` menjalankan semuanya dengan Docker dan HTTPS otomatis.
Butuh domain, akses `sudo`, dan port 80/443 yang kosong, jadi tidak cocok untuk VPS bersama ini.
Isi `deploy/.env` (contoh di `deploy/.env.example`), lalu `docker compose up -d --build`.

## Batasan yang perlu diketahui

- Profil, riwayat, dan foto bukti tersimpan di browser pengguna, jadi tidak ikut pindah perangkat.
- Kuota bulanan gratis masih dihitung di browser. Server hanya membatasi per menit dan per hari.
- Belum ada fitur lupa kata sandi (butuh layanan email).
- Teks Syarat dan Privasi masih draf. Bagian bertanda `[ ... ]` di `src/lib/legalContent.ts` harus diputuskan tim.
