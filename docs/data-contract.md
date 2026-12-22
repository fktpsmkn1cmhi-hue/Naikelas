# Data Contract — SDM Roadmap (Agen Koko)

> Dokumen ini adalah sumber kebenaran untuk bentuk JSON request/response
> dan skema database backend Laravel.
> Frontend di `resources/js/sdm/` harus mengikuti kontrak ini.

---

## 1. Survey

Survei awal yang diisi peserta untuk membangun profil belajar.

### 1.1 Pertanyaan Survei (statis, disajikan frontend)

```jsonc
// GET /api/surveys/questions (atau hardcode di frontend)
[
  {
    "id": "background",          // string, unik
    "question": "...",
    "type": "single",            // "single" | "multiple" | "text"
    "options": ["Siswa SMK", ...], // nullable jika type=text
    "placeholder": null,         // nullable, hanya untuk type=text
    "mood": "greeting"           // hint emosi avatar Koko
  }
]
```

ID pertanyaan tetap: `background`, `major`, `interest`, `skills`, `careerGoal`, `weeklyHours`.

### 1.2 Jawaban Survei (disimpan di DB)

```jsonc
// POST /api/surveys
{
  "answers": {
    "background": "Siswa SMK",
    "major": "RPL",
    "interest": "Web & Aplikasi Digital",
    "skills": ["Dasar HTML & CSS", "Microsoft Office / Google Docs"],
    "careerGoal": "Junior Web Developer",
    "weeklyHours": "6–10 jam / minggu (Seimbang)"
  }
}
```

**Tabel `surveys`**

| Kolom         | Tipe                        | Keterangan                          |
|---------------|-----------------------------|-------------------------------------|
| id            | bigint unsigned PK          | auto increment                      |
| user_id       | FK → users.id               | peserta yang mengisi                |
| answers       | json                        | objek jawaban lengkap               |
| completed_at  | timestamp, nullable         | null = belum selesai                |
| created_at    | timestamp                   |                                     |
| updated_at    | timestamp                   |                                     |

---

## 2. Analisis Survei (Tool 1)

Fungsi murni (tanpa AI) yang membaca jawaban survei dan menghasilkan:
- `trackName` — bidang karier yang disarankan
- `targetRole` — nama posisi target yang ringkas
- `weeklyHours` — ritme belajar
- `currentSkills` — skill yang sudah dimiliki

### 2.1 Inferensi Track

Aturan keyword → track (dari `inferTrackFromGoal`):

| Keyword mengandung                                        | Track                                    |
|-----------------------------------------------------------|------------------------------------------|
| admin, excel, data, kantor                                | Administrasi Kantor & Data               |
| desain, design, konten, sosial, figma                     | Desain Grafis & Konten Sosial Media      |
| customer, cs, layanan, operasional                        | Customer Service & Operasional Bisnis    |
| _(default)_                                               | Web & Aplikasi Digital                   |

Jika survei punya field `interest`, gunakan langsung. Keyword hanya fallback
jika field kosong atau dipakai agen Koko dari `goalText`.

### 2.2 Inferensi Target Role

Aturan (dari `extractCleanTargetRole`):

| Track                                   | Default Role                          | Variasi                               |
|-----------------------------------------|---------------------------------------|---------------------------------------|
| Desain Grafis & Konten Sosial Media     | Desainer Konten Media Sosial          | + (Remote) jika keyword remote/wfh    |
| Administrasi Kantor & Data              | Staff Administrasi Kantor             | Staff Administrasi & Excel jika excel/data |
| Customer Service & Operasional Bisnis   | Customer Support & Operasional        | + (Remote)                            |
| Web & Aplikasi Digital                  | Junior Web Developer                  | Junior Front-End Developer jika "front" |

### 2.3 Inferensi Jam Belajar

| Keyword mengandung              | Hasil                              |
|---------------------------------|------------------------------------|
| 1 bulan, 2 bulan, cepat         | 11–15 jam / minggu (Fokus)         |
| santai, 6 bulan                  | 3–5 jam / minggu (Santai)          |
| _(default)_                      | 6–10 jam / minggu (Seimbang)       |

### 2.4 Output Analisis Survei

```jsonc
{
  "trackName": "Web & Aplikasi Digital",
  "targetRole": "Junior Web Developer",
  "weeklyHours": "6–10 jam / minggu (Seimbang)",
  "weeklyTargetSessions": 3,       // 2–5, dari getWeeklyTargetFromHours
  "currentSkills": ["Dasar HTML & CSS"],
  "targetJobMatch": {
    "targetRole": "Junior Web Developer",
    "requiredSkills": ["HTML5 Semantik", "CSS Layout & Responsif", ...],
    "ownedSkills": ["HTML5 Semantik"],
    "missingSkills": ["CSS Layout & Responsif", ...],
    "matchPercent": 38
  }
}
```

---

## 3. Susun Roadmap (Tool 2)

Fungsi murni yang menerima output Analisis Survei dan menghasilkan
roadmap 5 level.

### 3.1 Konfigurasi Track (statis)

Empat track, masing-masing berisi:
- `targetRole` — default role
- `requiredSkills` — 5 skill utama
- `levels` — array 5 level, masing-masing:

```jsonc
{
  "id": "lvl-1",
  "level": 1,
  "title": "Fondasi Struktur Web & Etika Kerja Digital",
  "targetSkills": ["HTML5 Semantik", "Struktur Dokumen", "Etika Kerja Tim"],
  "baseWeeks": 2,
  "description": "...",
  "kokoReason": "..."
}
```

### 3.2 Penyesuaian Durasi

- `weeklyHours` mengandung "11" atau "15" → `weeks = max(1, baseWeeks - 1)`
- `revisionNote` mengandung "cepat/padat/singkat" → `weeks -= 1` (min 1)
- `revisionNote` mengandung "santai/ringan/pelan" → `weeks += 1`

### 3.3 Output Roadmap

```jsonc
{
  "id": "rm-{timestamp}",
  "version": 1,
  "trackName": "Web & Aplikasi Digital",
  "careerGoal": "Junior Web Developer",
  "weeklyHours": "6–10 jam / minggu (Seimbang)",
  "weeklyTargetSessions": 3,
  "totalWeeks": 10,
  "revisionNote": null,
  "approved": false,
  "summary": "Roadmap 5 level (±10 minggu) khusus target ...",
  "targetJobMatch": { ... },       // sama seperti bagian 2.4
  "levels": [
    {
      "id": "lvl-1",
      "level": 1,
      "title": "...",
      "targetSkills": ["...", "...", "..."],
      "weeks": 2,
      "duration": "2 minggu",
      "status": "in_progress",      // "in_progress" | "locked" | "completed"
      "description": "...",
      "kokoReason": "..."
    }
    // ... 5 level total
  ]
}
```

**Tabel `roadmaps`**

| Kolom                  | Tipe                  | Keterangan                                |
|------------------------|-----------------------|-------------------------------------------|
| id                     | bigint unsigned PK    |                                           |
| user_id                | FK → users.id         |                                           |
| survey_id              | FK → surveys.id       |                                           |
| version                | integer unsigned      | mulai dari 1, naik per revisi             |
| track_name             | string                | nama track                                |
| career_goal            | string                | posisi target                             |
| weekly_hours           | string                | label ritme belajar                       |
| weekly_target_sessions | integer unsigned      | 2–5                                       |
| total_weeks            | integer unsigned      | total estimasi minggu                     |
| revision_note          | text, nullable        | catatan revisi dari peserta               |
| approved               | boolean, default false|                                           |
| summary                | text                  | ringkasan roadmap                         |
| target_job_match       | json                  | objek targetJobMatch                      |
| created_at             | timestamp             |                                           |
| updated_at             | timestamp             |                                           |

**Tabel `roadmap_levels`**

| Kolom          | Tipe                  | Keterangan                                 |
|----------------|-----------------------|--------------------------------------------|
| id             | bigint unsigned PK    |                                            |
| roadmap_id     | FK → roadmaps.id      |                                            |
| level          | tinyint unsigned      | 1–5                                        |
| title          | string                |                                            |
| target_skills  | json                  | array string                               |
| weeks          | integer unsigned      | durasi estimasi                            |
| status         | string, default locked| "in_progress", "locked", "completed"       |
| description    | text                  |                                            |
| koko_reason    | text                  |                                            |
| created_at     | timestamp             |                                            |
| updated_at     | timestamp             |                                            |

---

## 4. Agent Runs & Steps

Setiap kali agen Koko menjalankan alur (misalnya menyusun roadmap),
satu `agent_run` dicatat dengan beberapa `agent_steps`.

**Tabel `agent_runs`**

| Kolom        | Tipe                  | Keterangan                                  |
|--------------|-----------------------|---------------------------------------------|
| id           | bigint unsigned PK    |                                             |
| user_id      | FK → users.id         |                                             |
| goal_text    | text                  | tujuan yang diketik peserta                 |
| target_role  | string, nullable      | posisi target hasil inferensi               |
| track_name   | string, nullable      | track hasil inferensi                       |
| status       | string, default pending| "pending", "running", "completed", "failed"|
| created_at   | timestamp             |                                             |
| updated_at   | timestamp             |                                             |

**Tabel `agent_steps`**

| Kolom        | Tipe                  | Keterangan                                  |
|--------------|-----------------------|---------------------------------------------|
| id           | bigint unsigned PK    |                                             |
| agent_run_id | FK → agent_runs.id    |                                             |
| order        | tinyint unsigned      | urutan langkah (1–4)                        |
| title        | string                | judul langkah                               |
| status       | string, default waiting| "waiting", "running", "completed", "failed"|
| summary      | text, nullable        | ringkasan hasil langkah                     |
| created_at   | timestamp             |                                             |
| updated_at   | timestamp             |                                             |

---

## 5. Approvals

Permintaan persetujuan dari agen ke peserta (misal: simpan roadmap).

**Tabel `approvals`**

| Kolom              | Tipe                  | Keterangan                              |
|--------------------|-----------------------|-----------------------------------------|
| id                 | bigint unsigned PK    |                                         |
| agent_run_id       | FK → agent_runs.id    |                                         |
| user_id            | FK → users.id         |                                         |
| action_type        | string                | "save_roadmap", "save_portfolio", dll   |
| title              | string                | judul persetujuan                       |
| payload            | json                  | data lengkap (what, reason, impact, dll)|
| decision           | string, nullable      | "approved", "rejected", null = pending  |
| decided_at         | timestamp, nullable   |                                         |
| created_at         | timestamp             |                                         |
| updated_at         | timestamp             |                                         |

### 5.1 Struktur `payload`

```jsonc
{
  "actionType": "save_roadmap",
  "title": "Simpan roadmap ini?",
  "targetRole": "Junior Web Developer",
  "matchPercent": 38,
  "missingSkills": ["CSS Layout & Responsif", ...],
  "totalWeeks": 10,
  "weeklyTargetSessions": 3,
  "levelsCount": 5,
  "whatWillBeDone": "Menyimpan roadmap 5 level untuk posisi ...",
  "reason": "Jalur Web & Aplikasi Digital dengan ritme ...",
  "dataUsed": ["Profil: ...", "Skill awal: ...", "Kebutuhan ..."],
  "impact": "Roadmap 5 level (±10 minggu) aktif di Dashboard."
}
```

---

## 6. Activity Logs

Catatan aktivitas penting untuk audit trail.

**Tabel `activity_logs`**

| Kolom        | Tipe                  | Keterangan                                  |
|--------------|-----------------------|---------------------------------------------|
| id           | bigint unsigned PK    |                                             |
| user_id      | FK → users.id         |                                             |
| action       | string                | "survey_completed", "roadmap_created", "roadmap_approved", "step_completed", dll |
| subject_type | string, nullable      | morph type (App\Models\Roadmap, dll)        |
| subject_id   | bigint unsigned, nullable | morph id                                |
| meta         | json, nullable        | data tambahan bebas                         |
| created_at   | timestamp             |                                             |

Kolom `updated_at` tidak diperlukan (log bersifat append-only).

---

## 7. Admin _(belum final — jangan diimplementasi dulu)_

Rencana fitur admin: dashboard statistik, manajemen user, moderasi.
Detail menyusul.

---

## 8. Enum & Konstanta

### 8.1 Track Names

```
Web & Aplikasi Digital
Administrasi Kantor & Data
Desain Grafis & Konten Sosial Media
Customer Service & Operasional Bisnis
```

### 8.2 User Roles

```
user    (default)
admin
```

### 8.3 Status Roadmap Level

```
locked        — belum bisa diakses
in_progress   — sedang dikerjakan
completed     — sudah selesai
```

### 8.4 Status Agent Step

```
waiting       — belum dijalankan
running       — sedang berjalan
completed     — berhasil
failed        — gagal (bisa retry)
```

### 8.5 Status Agent Run

```
pending       — belum dimulai
running       — sedang berjalan
completed     — semua langkah selesai
failed        — ada langkah gagal dan tidak di-retry
```

### 8.6 Approval Decisions

```
approved
rejected
(null = belum diputuskan / pending)
```

---

## 9. Pertanyaan Terbuka _(belum final)_

- Apakah perlu versioning jawaban survei (bukan hanya roadmap)?
- Apakah materials/materi belajar disimpan di DB atau tetap statis di frontend?
- Mekanisme notifikasi persetujuan (polling vs websocket)?
- Vendor & job listing: statis atau dinamis dari DB?

---

## Catatan Teknis

- Semua FK menggunakan `constrained()->cascadeOnDelete()` kecuali
  `activity_logs` yang menggunakan `nullOnDelete()`.
- JSON fields disimpan sebagai `json` column (MySQL/PostgreSQL native).
- Timestamp menggunakan zona `UTC`; frontend mengonversi ke lokal.
