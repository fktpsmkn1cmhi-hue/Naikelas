<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\LearningModule;
use App\Models\PlacementAttempt;
use App\Models\PlacementQuestion;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Seluruh alur pilihan materi, pengecekan butuh pemrograman, soal tes, dan penilaian
 * dikerjakan oleh KODE (tanpa memanggil Gemini).
 */
class PlacementFlowController extends Controller
{
    /**
     * Ambil daftar bidang materi yang sudah diterbitkan admin (beserta flag requires_programming).
     */
    public function fields(): JsonResponse
    {
        $modules = LearningModule::query()
            ->where('status', LearningModule::STATUS_PUBLISHED)
            ->where('is_programming_basic', false)
            ->orderBy('field')
            ->get();

        $grouped = [];
        foreach ($modules as $mod) {
            $key = mb_strtolower(trim($mod->field));
            if (! isset($grouped[$key])) {
                $grouped[$key] = [
                    'field' => trim($mod->field),
                    'requires_programming' => (bool) $mod->requires_programming,
                    'levels' => [],
                    'source' => 'module',
                ];
            }

            if ($mod->requires_programming) {
                $grouped[$key]['requires_programming'] = true;
            }

            if (! in_array($mod->level, $grouped[$key]['levels'], true)) {
                $grouped[$key]['levels'][] = $mod->level;
            }
        }

        $fields = array_values($grouped);

        // Jika admin belum menerbitkan modul apa pun, sediakan pilihan bidang standar agar alur tetap bisa dites
        if ($fields === []) {
            $fields = [
                [
                    'field' => 'Web & Aplikasi Digital',
                    'requires_programming' => true,
                    'levels' => ['fundamental', 'medium', 'expert'],
                    'source' => 'default',
                ],
                [
                    'field' => 'Data & Administrasi Perkantoran',
                    'requires_programming' => false,
                    'levels' => ['fundamental', 'medium', 'expert'],
                    'source' => 'default',
                ],
                [
                    'field' => 'Desain & Konten Kreatif',
                    'requires_programming' => false,
                    'levels' => ['fundamental', 'medium', 'expert'],
                    'source' => 'default',
                ],
            ];
        }

        return response()->json([
            'success' => true,
            'data' => $fields,
        ]);
    }

    /**
     * Ambil maksimal 5 soal tes penempatan buatan admin (tanpa kunci jawaban).
     */
    public function questions(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'category' => ['required', 'string', 'in:'.implode(',', PlacementQuestion::CATEGORIES)],
            'field' => ['nullable', 'string', 'max:120'],
        ]);

        $category = $validated['category'];
        $field = trim((string) ($validated['field'] ?? ''));

        // Prioritaskan soal khusus bidang jika ada, lalu lengkapi dengan soal umum kategori tsb (maks 5)
        $specific = $field !== ''
            ? PlacementQuestion::query()
                ->where('category', $category)
                ->whereRaw('LOWER(field) = ?', [mb_strtolower($field)])
                ->orderBy('id')
                ->limit(5)
                ->get()
            : collect();

        $remaining = 5 - $specific->count();
        $general = $remaining > 0
            ? PlacementQuestion::query()
                ->where('category', $category)
                ->whereNull('field')
                ->orderBy('id')
                ->limit($remaining)
                ->get()
            : collect();

        $selected = $specific->concat($general)->take(5)->values();

        return response()->json([
            'success' => true,
            'data' => $selected->map(fn (PlacementQuestion $q) => [
                'id' => $q->id,
                'category' => $q->category,
                'field' => $q->field,
                'question' => $q->question,
                'options' => $q->options,
            ]),
        ]);
    }

    /**
     * Nilai jawaban tes penempatan (lulus >= 4 dari 5 soal; tidak ada tes berulang).
     */
    public function evaluate(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'field' => ['required', 'string', 'max:120'],
            'category' => ['required', 'string', 'in:'.implode(',', PlacementQuestion::CATEGORIES)],
            'answers' => ['required', 'array', 'min:1', 'max:5'],
            'answers.*.question_id' => ['required', 'integer', 'exists:placement_questions,id'],
            'answers.*.selected_index' => ['required', 'integer', 'min:0', 'max:3'],
        ]);

        $field = trim($validated['field']);
        $category = $validated['category'];
        $submitted = $validated['answers'];

        $questionIds = collect($submitted)->pluck('question_id')->unique()->values();
        $questionMap = PlacementQuestion::whereIn('id', $questionIds)->get()->keyBy('id');

        $score = 0;
        $total = 0;
        $recorded = [];

        foreach ($submitted as $row) {
            /** @var PlacementQuestion|null $q */
            $q = $questionMap->get($row['question_id']);
            if (! $q) {
                continue;
            }
            $total++;
            $isCorrect = (int) $row['selected_index'] === (int) $q->correct_index;
            if ($isCorrect) {
                $score++;
            }
            $recorded[] = [
                'question_id' => $q->id,
                'selected_index' => (int) $row['selected_index'],
                'correct' => $isCorrect,
            ];
        }

        // Aturan lulus: minimal 4 benar dari 5 soal (atau 80% bila jumlah soal < 5)
        $minPass = $total >= 5 ? 4 : max(1, (int) ceil($total * 0.8));
        $passed = $score >= $minPass;

        // Tentukan level akhir & apakah Dasar Pemrograman masuk di awal roadmap
        $includeProgrammingBasic = false;
        if ($category === PlacementQuestion::CATEGORY_PROGRAMMING_BASIC) {
            $assignedLevel = 'pemula';
            $includeProgrammingBasic = ! $passed;
            $friendlyMessage = $passed
                ? "Keren! Kamu benar {$score} dari {$total} soal. Dasar Pemrograman bisa kamu lewati dan kita langsung masuk ke materi {$field} level Pemula."
                : "Kamu benar {$score} dari {$total} soal. Kita kuatkan dulu dasarnya, ya — Dasar Pemrograman akan masuk di awal roadmap {$field}-mu.";
        } elseif ($category === PlacementQuestion::CATEGORY_INTERMEDIATE) {
            $assignedLevel = $passed ? 'intermediate' : 'pemula';
            $friendlyMessage = $passed
                ? "Mantap! Kamu benar {$score} dari {$total} soal dan lulus tes Intermediate. Roadmap {$field} akan dimulai di level Intermediate."
                : "Kamu benar {$score} dari {$total} soal. Kita kuatkan dulu dasarnya, ya — roadmap {$field} akan dimulai dari level Pemula dulu biar fondasinya mantap.";
        } else {
            // expert
            $assignedLevel = $passed ? 'expert' : 'intermediate';
            $friendlyMessage = $passed
                ? "Luar biasa! Kamu benar {$score} dari {$total} soal dan lulus tes Expert. Roadmap {$field} akan disusun di level Expert."
                : "Kamu benar {$score} dari {$total} soal. Kita kuatkan dulu dasarnya, ya — roadmap {$field} akan dimulai dari level Intermediate dulu supaya langkah ke Expert makin siap.";
        }

        $attempt = PlacementAttempt::create([
            'user_id' => $request->user()->id,
            'field' => $field,
            'category' => $category,
            'score' => $score,
            'total' => $total,
            'passed' => $passed,
            'assigned_level' => $assignedLevel,
            'include_programming_basic' => $includeProgrammingBasic,
            'answers' => $recorded,
        ]);

        return response()->json([
            'success' => true,
            'data' => [
                'attempt_id' => $attempt->id,
                'score' => $score,
                'total' => $total,
                'min_pass' => $minPass,
                'passed' => $passed,
                'assigned_level' => $assignedLevel,
                'include_programming_basic' => $includeProgrammingBasic,
                'friendly_message' => $friendlyMessage,
            ],
        ]);
    }
}
