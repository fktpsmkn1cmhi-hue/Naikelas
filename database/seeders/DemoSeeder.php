<?php

namespace Database\Seeders;

use App\Models\ActivityLog;
use App\Models\JobListing;
use App\Models\Roadmap;
use App\Models\Streak;
use App\Models\Survey;
use App\Models\User;
use Illuminate\Database\Seeder;

class DemoSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::where('email', 'admin@sdmroadmap.test')->first();
        $user1 = $this->createUser1();
        $user2 = $this->createUser2();
        $user3 = $this->createUser3();

        $survey1 = $this->seedSurveyUser1($user1);
        $survey3 = $this->seedSurveyUser3($user3);

        $this->seedRoadmapUser1($user1, $survey1);
        $this->seedRoadmapUser3($user3, $survey3);

        $this->seedJobListings();
        $this->seedStreaks($user1, $user3);
        $this->seedActivityLogs($admin ?? $user1, $user1, $user2, $user3);
    }

    private function createUser1(): User
    {
        return User::create([
            'name' => 'Rina Anggraeni',
            'email' => 'user1@test.com',
            'password' => env('SEED_USER_PASSWORD', 'password'),
            'email_verified_at' => now(),
        ]);
    }

    private function createUser2(): User
    {
        return User::create([
            'name' => 'Budi Santoso',
            'email' => 'user2@test.com',
            'password' => env('SEED_USER_PASSWORD', 'password'),
            'email_verified_at' => now(),
        ]);
    }

    private function createUser3(): User
    {
        return User::create([
            'name' => 'Dina Permata',
            'email' => 'user3@test.com',
            'password' => env('SEED_USER_PASSWORD', 'password'),
            'email_verified_at' => now(),
        ]);
    }

    private function seedSurveyUser1(User $user): Survey
    {
        return Survey::create([
            'user_id' => $user->id,
            'answers' => [
                'background' => 'Siswa SMK',
                'major' => 'Rekayasa Perangkat Lunak',
                'interest' => 'Web & Aplikasi Digital',
                'skills' => ['HTML Dasar', 'CSS Dasar'],
                'careerGoal' => 'Frontend Developer',
                'weeklyHours' => '11–15 jam / minggu (Fokus)',
            ],
            'completed_at' => now()->subDays(14),
        ]);
    }

    private function seedSurveyUser3(User $user): Survey
    {
        return Survey::create([
            'user_id' => $user->id,
            'answers' => [
                'background' => 'Fresh Graduate',
                'major' => 'Teknik Informatika',
                'interest' => 'Web & Aplikasi Digital',
                'skills' => ['Java Dasar'],
                'careerGoal' => 'Android Developer',
                'weeklyHours' => '6–10 jam / minggu (Seimbang)',
            ],
            'completed_at' => now()->subDays(7),
        ]);
    }

    private function seedRoadmapUser1(User $user, Survey $survey): void
    {
        $roadmap = Roadmap::create([
            'user_id' => $user->id,
            'survey_id' => $survey->id,
            'version' => 1,
            'track_name' => 'Web & Aplikasi Digital',
            'career_goal' => 'Frontend Developer',
            'weekly_hours' => '11–15 jam / minggu (Fokus)',
            'weekly_target_sessions' => 4,
            'total_weeks' => 10,
            'approved' => true,
            'summary' => 'Roadmap 5 level (±10 minggu) untuk menjadi Frontend Developer siap kerja.',
            'target_job_match' => [
                'targetRole' => 'Frontend Developer',
                'matchPercent' => 38,
                'ownedSkills' => ['HTML5 Semantik', 'CSS Layout & Responsif'],
                'missingSkills' => ['JavaScript ES6 & DOM', 'Git & Kolaborasi Tim', 'Mini Proyek Portofolio'],
            ],
        ]);

        $levels = [
            [
                'level' => 1,
                'title' => 'Fondasi HTML & CSS Semantik',
                'target_skills' => ['HTML5 Semantik', 'Struktur Dokumen', 'Etika Kerja Tim'],
                'weeks' => 1,
                'status' => 'completed',
                'description' => 'Membangun fondasi struktur halaman web yang rapi dan kebiasaan komunikasi kerja profesional.',
                'koko_reason' => 'Pondasi struktur web harus kuat sebelum masuk ke tampilan dan kode interaktif.',
            ],
            [
                'level' => 2,
                'title' => 'Tata Letak Responsif (Mobile-First CSS)',
                'target_skills' => ['Flexbox & Grid', 'Desain Responsif HP', 'Tipografi & Kontras'],
                'weeks' => 2,
                'status' => 'completed',
                'description' => 'Membuat antarmuka yang nyaman dipakai di layar HP maupun desktop.',
                'koko_reason' => 'Sebagian besar lowongan Junior Front-End menguji kemampuan merapikan tampilan di layar HP.',
            ],
            [
                'level' => 3,
                'title' => 'Logika JavaScript Dasar & Interaksi',
                'target_skills' => ['JavaScript ES6', 'Manipulasi DOM', 'Validasi Form'],
                'weeks' => 3,
                'status' => 'completed',
                'description' => 'Menghidupkan tombol, formulir, dan umpan balik pengguna di browser.',
                'koko_reason' => 'Skill JavaScript dasar adalah pembeda utama antara pelamar statis dan yang siap kerja.',
            ],
            [
                'level' => 4,
                'title' => 'React Dasar & Komponen UI',
                'target_skills' => ['React Component', 'Props & State', 'React Router'],
                'weeks' => 3,
                'status' => 'completed',
                'description' => 'Membangun UI interaktif menggunakan React dan memahami konsep komponen.',
                'koko_reason' => 'React adalah library paling dicari untuk posisi Frontend Developer di Indonesia.',
            ],
            [
                'level' => 5,
                'title' => 'Proyek Portofolio & Kesiapan Wawancara',
                'target_skills' => ['Git & GitHub', 'Mini App Portofolio', 'Simulasi Interview'],
                'weeks' => 1,
                'status' => 'completed',
                'description' => 'Menyusun satu proyek portofolio utuh dan berlatih presentasi kerja.',
                'koko_reason' => 'Perusahaan hampir selalu menanyakan link proyek nyata saat tes awal.',
            ],
        ];

        foreach ($levels as $level) {
            $roadmap->levels()->create($level);
        }
    }

    private function seedRoadmapUser3(User $user, Survey $survey): void
    {
        $roadmap = Roadmap::create([
            'user_id' => $user->id,
            'survey_id' => $survey->id,
            'version' => 1,
            'track_name' => 'Web & Aplikasi Digital',
            'career_goal' => 'Android Developer',
            'weekly_hours' => '6–10 jam / minggu (Seimbang)',
            'weekly_target_sessions' => 3,
            'total_weeks' => 12,
            'approved' => true,
            'summary' => 'Roadmap 5 level (±12 minggu) untuk menjadi Android Developer pemula.',
            'target_job_match' => [
                'targetRole' => 'Android Developer',
                'matchPercent' => 28,
                'ownedSkills' => [],
                'missingSkills' => ['HTML5 Semantik', 'CSS Layout & Responsif', 'JavaScript ES6 & DOM', 'Git & Kolaborasi Tim', 'Mini Proyek Portofolio'],
            ],
        ]);

        $levels = [
            [
                'level' => 1,
                'title' => 'Kotlin Basics & Sintaks Dasar',
                'target_skills' => ['Kotlin Syntax', 'Variabel & Tipe Data', 'Control Flow'],
                'weeks' => 2,
                'status' => 'completed',
                'description' => 'Menguasai sintaks dasar Kotlin sebagai bahasa utama pengembangan Android.',
                'koko_reason' => 'Kotlin adalah bahasa resmi Android, harus dikuasai sebelum membangun UI.',
            ],
            [
                'level' => 2,
                'title' => 'Android UI & Layout XML',
                'target_skills' => ['Activity & Fragment', 'ConstraintLayout', 'RecyclerView'],
                'weeks' => 3,
                'status' => 'in_progress',
                'description' => 'Membuat tampilan aplikasi Android yang responsif dan terstruktur.',
                'koko_reason' => 'Memahami layout XML adalah fondasi untuk membangun UI Android yang baik.',
            ],
            [
                'level' => 3,
                'title' => 'Navigasi & Penyimpanan Data Lokal',
                'target_skills' => ['Navigation Component', 'Room Database', 'SharedPreferences'],
                'weeks' => 3,
                'status' => 'locked',
                'description' => 'Mengatur perpindahan halaman dan menyimpan data di perangkat pengguna.',
                'koko_reason' => 'Navigasi yang baik dan penyimpanan lokal adalah kebutuhan dasar setiap aplikasi.',
            ],
            [
                'level' => 4,
                'title' => 'Koneksi API & Arsitektur MVVM',
                'target_skills' => ['Retrofit', 'ViewModel & LiveData', 'Coroutines'],
                'weeks' => 3,
                'status' => 'locked',
                'description' => 'Menghubungkan aplikasi ke server dan menerapkan pola arsitektur bersih.',
                'koko_reason' => 'Sebagian besar aplikasi Android modern membutuhkan koneksi API dan arsitektur MVVM.',
            ],
            [
                'level' => 5,
                'title' => 'Proyek Mini & Persiapan Wawancara',
                'target_skills' => ['Proyek Portofolio Android', 'Play Store Deploy', 'Simulasi Interview'],
                'weeks' => 1,
                'status' => 'locked',
                'description' => 'Membangun satu aplikasi utuh untuk portofolio dan berlatih wawancara.',
                'koko_reason' => 'Aplikasi nyata di Play Store menjadi bukti terkuat kemampuan pengembang pemula.',
            ],
        ];

        foreach ($levels as $level) {
            $roadmap->levels()->create($level);
        }
    }

    private function seedJobListings(): void
    {
        $jobs = [
            [
                'title' => 'Frontend Developer Intern',
                'company' => 'PT Teknologi Nusantara',
                'location' => 'Jakarta',
                'type' => 'Magang',
                'track' => 'Web & Aplikasi Digital',
                'salary' => 'Rp 2.500.000 – Rp 3.500.000',
                'required_skills' => ['HTML5 Semantik', 'CSS Layout', 'JavaScript ES6', 'Responsif HP'],
                'apply_url' => 'https://www.jobstreet.co.id/id/frontend-developer-intern-jobs',
                'description' => 'Membantu tim frontend membangun antarmuka web responsif menggunakan HTML, CSS, dan JavaScript. Cocok untuk lulusan SMK/SMA yang ingin memulai karier di bidang web development.',
            ],
            [
                'title' => 'Android Developer Intern',
                'company' => 'Startup Karya Digital',
                'location' => 'Bandung',
                'type' => 'Magang',
                'track' => 'Web & Aplikasi Digital',
                'salary' => 'Rp 2.000.000 – Rp 3.000.000',
                'required_skills' => ['Kotlin Syntax', 'Android UI', 'RecyclerView', 'Git'],
                'apply_url' => 'https://www.jobstreet.co.id/id/android-developer-intern-jobs',
                'description' => 'Bergabung dengan tim mobile untuk mengembangkan fitur aplikasi Android menggunakan Kotlin. Peluang belajar langsung dari senior developer.',
            ],
            [
                'title' => 'UI/UX Designer Junior',
                'company' => 'Creative Agency Surabaya',
                'location' => 'Surabaya',
                'type' => 'Penuh waktu',
                'track' => 'Desain Grafis & Konten Sosial Media',
                'salary' => 'Rp 3.500.000 – Rp 5.000.000',
                'required_skills' => ['Figma', 'User Research', 'Prototyping', 'Desain Visual'],
                'apply_url' => 'https://glints.com/id/opportunities/jobs/explore?keyword=ui%20ux%20designer&country=ID',
                'description' => 'Merancang tampilan aplikasi dan website dengan Figma. Bertanggung jawab atas user research sederhana dan prototyping.',
            ],
            [
                'title' => 'Data Entry Specialist',
                'company' => 'PT Administrasi Jaya',
                'location' => 'Semarang',
                'type' => 'Penuh waktu',
                'track' => 'Administrasi Kantor & Data',
                'salary' => 'Rp 3.000.000 – Rp 4.000.000',
                'required_skills' => ['Excel / Spreadsheet', 'Pengarsipan Digital', 'Ketelitian Data', 'Google Workspace'],
                'apply_url' => 'https://www.jobstreet.co.id/id/data-entry-jobs',
                'description' => 'Memasukkan dan memvalidasi data ke dalam sistem perusahaan. Dibutuhkan ketelitian tinggi dan kecepatan mengetik yang baik.',
            ],
            [
                'title' => 'Junior Web Developer',
                'company' => 'Software House Bandung',
                'location' => 'Bandung',
                'type' => 'Penuh waktu',
                'track' => 'Web & Aplikasi Digital',
                'salary' => 'Rp 4.000.000 – Rp 6.000.000',
                'required_skills' => ['JavaScript ES6', 'React Component', 'Laravel', 'Git & GitHub'],
                'apply_url' => 'https://www.jobstreet.co.id/id/junior-web-developer-jobs',
                'description' => 'Mengembangkan fitur website klien menggunakan Laravel dan React. Kesempatan untuk belajar fullstack development dari tim berpengalaman.',
            ],
            [
                'title' => 'Social Media Specialist',
                'company' => 'Digital Marketing Agency',
                'location' => 'Yogyakarta',
                'type' => 'Penuh waktu',
                'track' => 'Desain Grafis & Konten Sosial Media',
                'salary' => 'Rp 3.500.000 – Rp 4.500.000',
                'required_skills' => ['Canva / Figma', 'Copywriting', 'Kalender Konten', 'Desain Visual'],
                'apply_url' => 'https://glints.com/id/opportunities/jobs/explore?keyword=social%20media%20specialist&country=ID',
                'description' => 'Mengelola akun media sosial klien, membuat konten visual menarik, dan menyusun kalender konten bulanan.',
            ],
            [
                'title' => 'IT Support',
                'company' => 'PT Solusi Teknologi',
                'location' => 'Makassar',
                'type' => 'Penuh waktu',
                'track' => 'Web & Aplikasi Digital',
                'salary' => 'Rp 3.200.000 – Rp 4.500.000',
                'required_skills' => ['HTML & CSS', 'Debugging Dasar', 'Jaringan Dasar', 'Komunikasi Tim'],
                'apply_url' => 'https://www.jobstreet.co.id/id/it-support-jobs',
                'description' => 'Membantu menangani masalah teknis pengguna, mengelola jaringan lokal, dan mendukung operasional IT perusahaan.',
            ],
            [
                'title' => 'Quality Assurance Intern',
                'company' => 'Fintech Startup',
                'location' => 'Jakarta',
                'type' => 'Magang',
                'track' => 'Web & Aplikasi Digital',
                'salary' => 'Rp 2.500.000 – Rp 3.500.000',
                'required_skills' => ['Test Case', 'Bug Reporting', 'JavaScript ES6', 'Ketelitian Data'],
                'apply_url' => 'https://www.jobstreet.co.id/id/quality-assurance-jobs',
                'description' => 'Melakukan pengujian manual dan menulis test case untuk fitur baru aplikasi fintech. Belajar dasar QA dan bug reporting.',
            ],
            [
                'title' => 'Staff Administrasi Kantor',
                'company' => 'CV Harmoni Solusi Kantor',
                'location' => 'Bandung',
                'type' => 'Penuh waktu',
                'track' => 'Administrasi Kantor & Data',
                'salary' => 'Rp 3.800.000 – Rp 4.800.000',
                'required_skills' => ['Excel / Spreadsheet', 'Surat Menyurat', 'Pengarsipan Digital', 'Google Workspace'],
                'apply_url' => 'https://www.jobstreet.co.id/id/staff-administrasi-jobs',
                'description' => 'Mengelola dokumen, surat menyurat, dan laporan mingguan kantor. Cocok untuk lulusan yang teliti dan terorganisir.',
            ],
            [
                'title' => 'Customer Support & Admin Operasional',
                'company' => 'PT Niaga Laju Bersama',
                'location' => 'Yogyakarta',
                'type' => 'Penuh waktu',
                'track' => 'Customer Service & Operasional Bisnis',
                'salary' => 'Rp 3.500.000 – Rp 4.500.000',
                'required_skills' => ['Komunikasi', 'Email Profesional', 'Spreadsheet Dasar', 'Penanganan Keluhan'],
                'apply_url' => 'https://www.jobstreet.co.id/id/customer-support-jobs',
                'description' => 'Menangani pertanyaan pelanggan melalui chat dan email serta mendukung operasional harian tim.',
            ],
            [
                'title' => 'Customer Service Representative',
                'company' => 'PT Layanan Prima',
                'location' => 'Jakarta',
                'type' => 'Penuh waktu',
                'track' => 'Customer Service & Operasional Bisnis',
                'salary' => 'Rp 3.800.000 – Rp 5.000.000',
                'required_skills' => ['Komunikasi', 'Empati Pelanggan', 'CRM Dasar', 'Email Profesional'],
                'apply_url' => 'https://www.kalibrr.id/home/te/customer-service-representative',
                'description' => 'Melayani pelanggan via telepon dan live chat, mencatat keluhan, serta memberikan solusi cepat sesuai SOP perusahaan.',
            ],
            [
                'title' => 'Content Creator & Desainer Grafis',
                'company' => 'Studio Pastel Kreatif',
                'location' => 'Remote',
                'type' => 'Kontrak',
                'track' => 'Desain Grafis & Konten Sosial Media',
                'salary' => 'Rp 4.000.000 – Rp 5.200.000',
                'required_skills' => ['Canva / Figma', 'Copywriting', 'Video Pendek', 'Kalender Konten'],
                'apply_url' => 'https://glints.com/id/opportunities/jobs/explore?keyword=content%20creator&country=ID',
                'description' => 'Memproduksi konten visual dan video pendek untuk media sosial klien. Bisa dikerjakan sepenuhnya remote.',
            ],
            [
                'title' => 'Junior Fullstack Developer',
                'company' => 'PT Sinar Inovasi Teknologi',
                'location' => 'Remote',
                'type' => 'Penuh waktu',
                'track' => 'Web & Aplikasi Digital',
                'salary' => 'Rp 5.000.000 – Rp 7.000.000',
                'required_skills' => ['JavaScript ES6', 'React Component', 'Laravel', 'REST API', 'Git & GitHub'],
                'apply_url' => 'https://www.jobstreet.co.id/id/fullstack-developer-jobs',
                'description' => 'Membangun fitur end-to-end aplikasi web menggunakan Laravel dan React. Lingkungan kerja remote-first yang kolaboratif.',
            ],
        ];

        foreach ($jobs as $job) {
            JobListing::create(array_merge($job, [
                'cover_image_url' => null,
                'source' => 'seed',
                'is_active' => true,
            ]));
        }
    }

    private function seedStreaks(User $user1, User $user3): void
    {
        Streak::create([
            'user_id' => $user1->id,
            'current_streak' => 5,
            'longest_streak' => 12,
            'last_activity_date' => now()->toDateString(),
            'total_activity_days' => 20,
        ]);

        Streak::create([
            'user_id' => $user3->id,
            'current_streak' => 2,
            'longest_streak' => 2,
            'last_activity_date' => now()->toDateString(),
            'total_activity_days' => 2,
        ]);
    }

    private function seedActivityLogs(User $admin, User $user1, User $user2, User $user3): void
    {
        $logs = [
            [
                'user_id' => $admin->id,
                'action' => 'login',
                'subject_type' => User::class,
                'subject_id' => $admin->id,
                'meta' => ['ip' => '127.0.0.1'],
                'created_at' => now()->subDays(10),
            ],
            [
                'user_id' => $user1->id,
                'action' => 'login',
                'subject_type' => User::class,
                'subject_id' => $user1->id,
                'meta' => ['ip' => '192.168.1.10'],
                'created_at' => now()->subDays(14),
            ],
            [
                'user_id' => $user1->id,
                'action' => 'survey_submitted',
                'subject_type' => Survey::class,
                'subject_id' => $user1->surveys()->first()?->id ?? 1,
                'meta' => ['track' => 'Web & Aplikasi Digital'],
                'created_at' => now()->subDays(14),
            ],
            [
                'user_id' => $user1->id,
                'action' => 'roadmap_generated',
                'subject_type' => Roadmap::class,
                'subject_id' => $user1->roadmaps()->first()?->id ?? 1,
                'meta' => ['version' => 1, 'track' => 'Web & Aplikasi Digital'],
                'created_at' => now()->subDays(13),
            ],
            [
                'user_id' => $user1->id,
                'action' => 'approval_approved',
                'subject_type' => Roadmap::class,
                'subject_id' => $user1->roadmaps()->first()?->id ?? 1,
                'meta' => ['decision' => 'approved'],
                'created_at' => now()->subDays(13),
            ],
            [
                'user_id' => $user1->id,
                'action' => 'job_viewed',
                'subject_type' => JobListing::class,
                'subject_id' => JobListing::first()?->id ?? 1,
                'meta' => ['job_title' => 'Frontend Developer Intern'],
                'created_at' => now()->subDays(10),
            ],
            [
                'user_id' => $user2->id,
                'action' => 'login',
                'subject_type' => User::class,
                'subject_id' => $user2->id,
                'meta' => ['ip' => '192.168.1.20'],
                'created_at' => now()->subDays(5),
            ],
            [
                'user_id' => $user3->id,
                'action' => 'login',
                'subject_type' => User::class,
                'subject_id' => $user3->id,
                'meta' => ['ip' => '192.168.1.30'],
                'created_at' => now()->subDays(7),
            ],
            [
                'user_id' => $user3->id,
                'action' => 'survey_submitted',
                'subject_type' => Survey::class,
                'subject_id' => $user3->surveys()->first()?->id ?? 2,
                'meta' => ['track' => 'Web & Aplikasi Digital'],
                'created_at' => now()->subDays(7),
            ],
            [
                'user_id' => $user3->id,
                'action' => 'roadmap_generated',
                'subject_type' => Roadmap::class,
                'subject_id' => $user3->roadmaps()->first()?->id ?? 2,
                'meta' => ['version' => 1, 'track' => 'Web & Aplikasi Digital'],
                'created_at' => now()->subDays(6),
            ],
        ];

        foreach ($logs as $log) {
            ActivityLog::create($log);
        }
    }
}
