<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\PlacementQuestion;
use Illuminate\Database\Seeder;

class PlacementQuestionSeeder extends Seeder
{
    public function run(): void
    {
        if (PlacementQuestion::count() > 0) {
            return;
        }

        $questions = [
            // === DASAR PEMROGRAMAN (5 soal) ===
            [
                'category' => PlacementQuestion::CATEGORY_PROGRAMMING_BASIC,
                'field' => null,
                'question' => 'Apa fungsi utama sebuah variabel dalam pemrograman?',
                'options' => [
                    'Menyimpan data sementara agar bisa dipakai dan diubah dalam program',
                    'Mempercepat koneksi internet komputer',
                    'Menghapus seluruh file di harddisk',
                    'Mengubah warna layar monitor secara permanen',
                ],
                'correct_index' => 0,
            ],
            [
                'category' => PlacementQuestion::CATEGORY_PROGRAMMING_BASIC,
                'field' => null,
                'question' => 'Struktur percabangan "if / else" digunakan untuk apa?',
                'options' => [
                    'Mengulang perintah tanpa henti',
                    'Menjalankan blok kode berbeda berdasarkan kondisi benar atau salah',
                    'Menyimpan gambar ke database',
                    'Mengubah nama file proyek',
                ],
                'correct_index' => 1,
            ],
            [
                'category' => PlacementQuestion::CATEGORY_PROGRAMMING_BASIC,
                'field' => null,
                'question' => 'Jika kita ingin mengulang tugas yang sama sebanyak 10 kali, konsep apa yang paling tepat dipakai?',
                'options' => [
                    'Komentar (comment)',
                    'Perulangan (loop)',
                    'Tipe data boolean',
                    'Konstanta',
                ],
                'correct_index' => 1,
            ],
            [
                'category' => PlacementQuestion::CATEGORY_PROGRAMMING_BASIC,
                'field' => null,
                'question' => 'Apa tujuan membuat fungsi (function) di dalam kode?',
                'options' => [
                    'Membuat file kode jadi jauh lebih panjang',
                    'Membungkus logika agar rapi dan bisa dipanggil ulang tanpa menulis ulang',
                    'Menonaktifkan seluruh error program',
                    'Mengganti sistem operasi komputer',
                ],
                'correct_index' => 1,
            ],
            [
                'category' => PlacementQuestion::CATEGORY_PROGRAMMING_BASIC,
                'field' => null,
                'question' => 'Tipe data yang hanya memiliki dua nilai (true atau false) disebut...',
                'options' => ['String', 'Integer', 'Boolean', 'Array'],
                'correct_index' => 2,
            ],

            // === INTERMEDIATE (5 soal) ===
            [
                'category' => PlacementQuestion::CATEGORY_INTERMEDIATE,
                'field' => null,
                'question' => 'Apa perbedaan utama antara metode HTTP GET dan POST pada REST API?',
                'options' => [
                    'GET untuk mengambil data, POST untuk mengirim/membuat data baru',
                    'GET selalu mengenkripsi database, POST tidak',
                    'POST hanya bisa dipakai di HP',
                    'Tidak ada perbedaan sama sekali',
                ],
                'correct_index' => 0,
            ],
            [
                'category' => PlacementQuestion::CATEGORY_INTERMEDIATE,
                'field' => null,
                'question' => 'Dalam Git, perintah untuk membuat cabang baru agar pekerjaan fitur terpisah dari main adalah...',
                'options' => ['git delete', 'git checkout -b nama-fitur', 'git drop', 'git clear'],
                'correct_index' => 1,
            ],
            [
                'category' => PlacementQuestion::CATEGORY_INTERMEDIATE,
                'field' => null,
                'question' => 'Mengapa query database sebaiknya memakai parameterized query / ORM daripada menyambung string input user langsung?',
                'options' => [
                    'Supaya teks query lebih berwarna',
                    'Untuk mencegah serangan SQL Injection',
                    'Agar tabel tidak perlu primary key',
                    'Supaya semua kolom berubah menjadi teks',
                ],
                'correct_index' => 1,
            ],
            [
                'category' => PlacementQuestion::CATEGORY_INTERMEDIATE,
                'field' => null,
                'question' => 'Apa fungsi kode status HTTP 401 Unauthorized?',
                'options' => [
                    'Server berhasil menyimpan data baru',
                    'Pengguna belum terautentikasi / sesi login belum valid',
                    'Halaman tidak ditemukan selamanya',
                    'Browser perlu memperbesar ukuran font',
                ],
                'correct_index' => 1,
            ],
            [
                'category' => PlacementQuestion::CATEGORY_INTERMEDIATE,
                'field' => null,
                'question' => 'Mengapa API key rahasia harus disimpan di file .env server dan tidak ditaruh di kode frontend?',
                'options' => [
                    'Agar kode frontend lebih pendek',
                    'Karena kode frontend bisa dilihat siapa saja di browser sehingga key bisa disalahgunakan',
                    'Karena JavaScript tidak bisa membaca huruf kapital',
                    'Supaya file CSS tidak ikut termuat',
                ],
                'correct_index' => 1,
            ],

            // === EXPERT (5 soal) ===
            [
                'category' => PlacementQuestion::CATEGORY_EXPERT,
                'field' => null,
                'question' => 'Kapan sebaiknya proses berat (seperti generate audio/gambar AI) dipindahkan ke background queue worker?',
                'options' => [
                    'Saat proses butuh waktu lama agar request HTTP tidak timeout dan user tetap mendapat respons cepat',
                    'Hanya saat aplikasi tidak memakai database',
                    'Supaya semua error disembunyikan dari log',
                    'Ketika tombol di frontend tidak bisa diklik',
                ],
                'correct_index' => 0,
            ],
            [
                'category' => PlacementQuestion::CATEGORY_EXPERT,
                'field' => null,
                'question' => 'Apa tujuan utama menggunakan database transaction saat menyimpan beberapa tabel yang saling terkait?',
                'options' => [
                    'Menghapus semua index tabel',
                    'Menjamin atomicity: semua berhasil disimpan atau semuanya di-rollback bila ada yang gagal',
                    'Mengganti tipe database otomatis',
                    'Memperbesar ukuran kolom JSON',
                ],
                'correct_index' => 1,
            ],
            [
                'category' => PlacementQuestion::CATEGORY_EXPERT,
                'field' => null,
                'question' => 'Mengapa idempotency penting pada job queue yang memiliki fitur retry otomatis?',
                'options' => [
                    'Agar percobaan ulang tidak menggandakan data atau mengulang proses yang sudah selesai',
                    'Agar job hanya bisa jalan di jam malam',
                    'Supaya queue tidak perlu menyimpan status',
                    'Agar server mengabaikan batas rate limit',
                ],
                'correct_index' => 0,
            ],
            [
                'category' => PlacementQuestion::CATEGORY_EXPERT,
                'field' => null,
                'question' => 'Apa masalah N+1 query dan bagaimana cara mengatasinya di Laravel?',
                'options' => [
                    'Query terlalu sedikit; diatasi dengan loop tambahan',
                    'Query berulang di dalam loop untuk relasi; diatasi dengan eager loading (with())',
                    'Tabel tidak punya kolom created_at; diatasi dengan migration baru',
                    'Koneksi internet lambat; diatasi dengan memperbesar font',
                ],
                'correct_index' => 1,
            ],
            [
                'category' => PlacementQuestion::CATEGORY_EXPERT,
                'field' => null,
                'question' => 'Strategi backoff bertahap (exponential backoff) saat menghadapi HTTP 429 bertujuan untuk...',
                'options' => [
                    'Menyerang API lebih cepat agar langsung lolos',
                    'Memberi jeda makin panjang tiap percobaan ulang agar tidak memperparah rate limit',
                    'Menghapus cache browser pengguna',
                    'Mengubah method POST menjadi DELETE',
                ],
                'correct_index' => 1,
            ],
        ];

        foreach ($questions as $q) {
            PlacementQuestion::create($q);
        }
    }
}
