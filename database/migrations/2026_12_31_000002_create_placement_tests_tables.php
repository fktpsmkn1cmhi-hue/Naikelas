<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('placement_questions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('field', 120)->nullable()->index(); // null = soal umum kategori tsb
            $table->string('category', 30)->index(); // programming_basic | intermediate | expert
            $table->text('question');
            $table->json('options'); // array 4 pilihan jawaban
            $table->unsignedTinyInteger('correct_index'); // 0..3
            $table->timestamps();
        });

        Schema::create('placement_attempts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->string('field', 120);
            $table->string('category', 30); // programming_basic | intermediate | expert
            $table->unsignedTinyInteger('score');
            $table->unsignedTinyInteger('total');
            $table->boolean('passed');
            $table->string('assigned_level', 30); // pemula | intermediate | expert
            $table->boolean('include_programming_basic')->default(false);
            $table->json('answers')->nullable();
            $table->timestamps();

            $table->index(['user_id', 'field', 'category'], 'placement_attempt_user_lookup');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('placement_attempts');
        Schema::dropIfExists('placement_questions');
    }
};
