# SDM Roadmap — Koko 🎓

> Aplikasi roadmap karier adaptif berbasis AI untuk siswa SMK dan fresh graduate

## Deskripsi

Tingkat pengangguran lulusan SMK di Indonesia masih menjadi masalah serius. Banyak lulusan yang memiliki potensi namun tidak tahu harus mulai belajar dari mana, skill apa yang dibutuhkan industri, dan bagaimana mempersiapkan diri memasuki dunia kerja. Kesenjangan antara kurikulum sekolah dan kebutuhan pasar kerja membuat proses transisi semakin sulit.

**Koko** adalah AI agent yang menyusun roadmap belajar personal 5 level berdasarkan minat, kemampuan awal, dan target karier pengguna. Berbeda dari platform belajar biasa, Koko menggunakan pendekatan _Human-AI Collaboration_ — setiap rekomendasi AI harus disetujui pengguna sebelum disimpan, sehingga roadmap benar-benar sesuai kebutuhan dan keinginan mereka.

Aplikasi ini menyasar 4 track karier utama: **Web & Aplikasi Digital**, **Administrasi Kantor & Data**, **Desain Grafis & Konten Sosial Media**, dan **Customer Service & Operasional Bisnis** — bidang yang paling banyak menyerap tenaga kerja lulusan SMK/SMA.

## Fitur Utama

- **Survey Adaptif** — Analisis minat, latar belakang, dan kemampuan awal pengguna
- **AI Agent (Koko)** — Menyusun roadmap personal 5 level dengan estimasi waktu belajar
- **Human-in-the-Loop** — Pengguna bisa menyetujui, menolak, atau meminta revisi hasil AI
- **Gap Skill Analysis** — Menghitung persentase kecocokan skill terhadap posisi target
- **Materi Belajar per Level** — Artikel, video, latihan, dan kuis untuk setiap tahap
- **Rekomendasi Lowongan** — Daftar lowongan kerja yang sesuai skill dan track karier
- **Portofolio Builder** — Draf portofolio terstruktur dari data nyata pengguna (anti-halusinasi)
- **Dashboard Admin** — Monitoring pengguna, statistik, dan manajemen lowongan
- **Login Google** — Autentikasi cepat via Google OAuth

## Tech Stack

| Layer       | Teknologi                                                         |
| ----------- | ----------------------------------------------------------------- |
| Backend     | Laravel 13 (PHP 8.4), Laravel Sanctum                             |
| Frontend    | React 19, Inertia.js, Tailwind CSS, Vite                          |
| AI          | Google Gemini API (Function Calling, multi-turn)                  |
| Auth        | Sanctum (API token), Fortify + Passkeys, Google OAuth (Socialite) |
| Database    | SQLite (dev), MySQL (prod)                                        |
| UI Protocol | A2UI v1.0 (Agent-to-User Interface)                               |

## Arsitektur Agent

```
┌─────────────┐     ┌──────────────────────────────────────────────┐
│   Pengguna   │     │              AI Agent (Koko)                 │
│              │     │                                              │
│  Isi Survey ─┼────>│  1. Analisis Profil  (ambil_hasil_survei)   │
│              │     │  2. Hitung Gap Skill  (hitung_gap_skill)     │
│              │     │  3. Cari Lowongan     (cari_lowongan)        │
│              │     │  4. Susun Roadmap     (simpan_roadmap) ──┐   │
│              │     └──────────────────────────────────────────┼───┘
│              │                                                │
│  ┌───────────┼────────────────────────────────────────────────┘
│  │           │     ┌──────────────────────┐
│  ▼           │     │  Human-in-the-Loop   │
│ Kartu        │     │                      │
│ Persetujuan ─┼────>│  SETUJU → Simpan DB  │
│              │     │  TOLAK  → Revisi     │
│              │     └──────────────────────┘
└─────────────┘
```

**Alur Kerja:**

1. Pengguna mengisi survey latar belakang dan target karier
2. Gemini API menganalisis profil, menghitung gap skill, dan menyusun roadmap 5 level
3. Kartu persetujuan ditampilkan — pengguna memutuskan setuju atau minta revisi
4. Roadmap dan materi belajar tersimpan di database, siap dikerjakan bertahap

Semua tool berdampak (`simpan_roadmap`, `buat_file_word`, `kirim_data_vendor`) **wajib** mendapat persetujuan eksplisit pengguna sebelum dieksekusi.

## System Prerequisites

| Prasyarat | Versi Minimum                |
| --------- | ---------------------------- |
| PHP       | 8.4                          |
| Composer  | 2.x                          |
| Node.js   | 18+                          |
| npm       | 9+                           |
| SQLite    | 3.x (dev) / MySQL 8.x (prod) |
| Git       | 2.x                          |

## Environment Variables

Salin `.env.example` ke `.env`, lalu sesuaikan value-nya. Berikut daftar lengkap variable:

| Variable                   | Keterangan                                          | Wajib?                                                      |
| -------------------------- | --------------------------------------------------- | ----------------------------------------------------------- |
| **App**                    |                                                     |                                                             |
| `APP_NAME`                 | Nama aplikasi                                       | Tidak (default: Laravel)                                    |
| `APP_ENV`                  | Environment (`local` / `production`)                | Tidak (default: local)                                      |
| `APP_KEY`                  | Di-generate otomatis via `php artisan key:generate` | Ya                                                          |
| `APP_DEBUG`                | Mode debug (`true` / `false`)                       | Tidak (default: true)                                       |
| `APP_URL`                  | URL aplikasi                                        | Tidak (default: http://localhost:8000)                      |
| `APP_LOCALE`               | Bahasa default aplikasi                             | Tidak (default: en)                                         |
| `APP_FALLBACK_LOCALE`      | Bahasa fallback                                     | Tidak (default: en)                                         |
| `APP_FAKER_LOCALE`         | Locale untuk Faker (data dummy)                     | Tidak (default: en_US)                                      |
| `APP_MAINTENANCE_DRIVER`   | Driver mode maintenance                             | Tidak (default: file)                                       |
| `BCRYPT_ROUNDS`            | Jumlah rounds hashing password                      | Tidak (default: 12)                                         |
| **Logging**                |                                                     |                                                             |
| `LOG_CHANNEL`              | Channel logging                                     | Tidak (default: stack)                                      |
| `LOG_STACK`                | Stack channel                                       | Tidak (default: single)                                     |
| `LOG_DEPRECATIONS_CHANNEL` | Channel untuk deprecation warnings                  | Tidak (default: null)                                       |
| `LOG_LEVEL`                | Level minimum log                                   | Tidak (default: debug)                                      |
| **Seeding**                |                                                     |                                                             |
| `ADMIN_PASSWORD`           | Password akun admin saat seeding                    | Ya (seeding)                                                |
| `SEED_USER_PASSWORD`       | Password akun demo user saat seeding                | Ya (seeding)                                                |
| **Database**               |                                                     |                                                             |
| `DB_CONNECTION`            | Driver database (`sqlite` / `mysql`)                | Tidak (default: sqlite)                                     |
| `DB_HOST`                  | Host database (MySQL)                               | Tidak (default: 127.0.0.1)                                  |
| `DB_PORT`                  | Port database (MySQL)                               | Tidak (default: 3306)                                       |
| `DB_DATABASE`              | Nama database (MySQL)                               | Tidak                                                       |
| `DB_USERNAME`              | Username database (MySQL)                           | Tidak                                                       |
| `DB_PASSWORD`              | Password database (MySQL)                           | Tidak                                                       |
| **Session & Cache**        |                                                     |                                                             |
| `SESSION_DRIVER`           | Driver session                                      | Tidak (default: database)                                   |
| `SESSION_LIFETIME`         | Masa berlaku session (menit)                        | Tidak (default: 120)                                        |
| `CACHE_STORE`              | Driver cache                                        | Tidak (default: database)                                   |
| `QUEUE_CONNECTION`         | Driver queue                                        | Tidak (default: database)                                   |
| **Mail**                   |                                                     |                                                             |
| `MAIL_MAILER`              | Driver mailer                                       | Tidak (default: log)                                        |
| `MAIL_HOST`                | SMTP host                                           | Tidak                                                       |
| `MAIL_PORT`                | SMTP port                                           | Tidak                                                       |
| `MAIL_USERNAME`            | SMTP username                                       | Tidak                                                       |
| `MAIL_PASSWORD`            | SMTP password                                       | Tidak                                                       |
| `MAIL_FROM_ADDRESS`        | Alamat pengirim email                               | Tidak                                                       |
| `MAIL_FROM_NAME`           | Nama pengirim email                                 | Tidak                                                       |
| **Google OAuth**           |                                                     |                                                             |
| `GOOGLE_CLIENT_ID`         | OAuth client ID untuk login Google                  | Ya (login Google)                                           |
| `GOOGLE_CLIENT_SECRET`     | OAuth client secret untuk login Google              | Ya (login Google)                                           |
| `GOOGLE_REDIRECT_URI`      | Callback URL Google OAuth                           | Tidak (default: http://localhost:8000/auth/google/callback) |
| **AI Agent (Gemini)**      |                                                     |                                                             |
| `GEMINI_API_KEY`           | API key Google Gemini (dari AI Studio)              | Ya (fitur AI)                                               |
| `GEMINI_MODEL`             | Model Gemini yang digunakan                         | Tidak (default: gemini-4-hydrogen)                          |
| `GEMINI_MAX_TURNS`         | Jumlah turn maksimal agent per run                  | Tidak (default: 6)                                          |
| `GEMINI_TIMEOUT`           | Timeout request ke Gemini (detik)                   | Tidak (default: 30)                                         |
| `GEMINI_BASE_URL`          | Base URL Gemini API                                 | Tidak                                                       |
| **CORS**                   |                                                     |                                                             |
| `CORS_ALLOWED_ORIGINS`     | Origins yang diizinkan (comma-separated)            | Tidak (default: localhost:5173, localhost:3000)             |
| **Frontend**               |                                                     |                                                             |
| `VITE_APP_NAME`            | Nama app untuk Vite (frontend)                      | Tidak                                                       |

> **Catatan:** Jangan commit file `.env` ke repository. File `.env.example` sudah disediakan sebagai template tanpa value rahasia.

## Getting Started

```bash
# Clone repository
git clone https://github.com/your-org/naikelas.git
cd naikelas

# Install dependencies
composer install
npm install

# Setup environment
cp .env.example .env
php artisan key:generate

# Isi variable wajib di .env (lihat tabel Environment Variables di atas)

# Database
php artisan migrate --seed

# Jalankan
npm run dev          # Terminal 1 — Vite dev server
php artisan serve    # Terminal 2 — Laravel server
```

## Usage Example

1. **Register / Login** — Buka `http://localhost:8000`, buat akun baru atau login dengan akun demo
2. **Isi Survey** — Jawab pertanyaan tentang latar belakang, minat, dan target karier
3. **Tunggu AI Agent** — Koko akan menganalisis profil, menghitung gap skill, dan menyusun roadmap 5 level
4. **Review & Approve** — Periksa rekomendasi AI pada kartu persetujuan, lalu setujui atau minta revisi
5. **Mulai Belajar** — Ikuti materi belajar per level dan pantau progress di dashboard
6. **Lihat Lowongan** — Cek rekomendasi lowongan kerja yang sesuai dengan track karier

## Demo Credentials

Akun demo tersedia setelah seeding (`php artisan migrate --seed`):

| Email                   | Password                              | Role  | Status                       |
| ----------------------- | ------------------------------------- | ----- | ---------------------------- |
| `admin@sdmroadmap.test` | (dari `ADMIN_PASSWORD` di `.env`)     | Admin | —                            |
| `user1@test.com`        | (dari `SEED_USER_PASSWORD` di `.env`) | User  | Survey + roadmap lengkap     |
| `user2@test.com`        | (dari `SEED_USER_PASSWORD` di `.env`) | User  | Baru, belum survey           |
| `user3@test.com`        | (dari `SEED_USER_PASSWORD` di `.env`) | User  | Survey done, roadmap level 2 |

## Testing

```bash
php artisan test
```

## Lisensi & Acknowledgments

[MIT License](LICENSE)

**Tim SDM Roadmap** — Tech League 2026, GDG on Campus IPB
