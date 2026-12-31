<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasColumn('surveys', 'analysis')) {
            Schema::table('surveys', function (Blueprint $table) {
                $table->json('analysis')->nullable()->after('answers');
            });
        }

        if (! Schema::hasTable('roadmap_level_lessons')) {
            Schema::create('roadmap_level_lessons', function (Blueprint $table) {
                $table->id();
                $table->foreignId('roadmap_level_id')->unique()->constrained('roadmap_levels')->cascadeOnDelete();
                $table->string('status', 20)->default('pending')->index(); // pending | processing | ready | failed
                $table->json('segments_json')->nullable();
                $table->unsignedInteger('total_segments')->default(0);
                $table->unsignedInteger('completed_segments')->default(0);
                $table->text('error_message')->nullable();
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('roadmap_level_segments')) {
            Schema::create('roadmap_level_segments', function (Blueprint $table) {
                $table->id();
                $table->foreignId('roadmap_level_lesson_id')->constrained('roadmap_level_lessons')->cascadeOnDelete();
                $table->unsignedInteger('order_index');
                $table->string('title');
                $table->text('screen_text');
                $table->text('narration_text');
                $table->string('expression', 30)->default('menjelaskan');
                $table->text('image_prompt');
                $table->string('image_path')->nullable();
                $table->string('audio_path')->nullable();
                $table->string('status', 20)->default('pending'); // pending | done | failed
                $table->text('error_message')->nullable();
                $table->timestamps();

                $table->unique(['roadmap_level_lesson_id', 'order_index'], 'lesson_segment_order_unique');
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('roadmap_level_segments');
        Schema::dropIfExists('roadmap_level_lessons');
        if (Schema::hasColumn('surveys', 'analysis')) {
            Schema::table('surveys', function (Blueprint $table) {
                $table->dropColumn('analysis');
            });
        }
    }
};
