<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('learning_modules', function (Blueprint $table) {
            $table->id();
            $table->foreignId('created_by')->constrained('users')->cascadeOnDelete();
            $table->string('field', 100)->index(); // bidang, contoh: Cyber Security
            $table->string('level', 20)->index(); // fundamental | medium | expert
            $table->boolean('requires_programming')->default(false);
            $table->boolean('is_programming_basic')->default(false);
            $table->string('original_filename');
            $table->string('status', 20)->default('draf')->index(); // draf | terbit
            $table->timestamp('published_at')->nullable();
            $table->timestamps();
        });

        Schema::create('learning_module_chapters', function (Blueprint $table) {
            $table->id();
            $table->foreignId('learning_module_id')->constrained('learning_modules')->cascadeOnDelete();
            $table->unsignedInteger('order_index');
            $table->string('title');
            $table->longText('content');
            $table->timestamps();

            $table->unique(['learning_module_id', 'order_index'], 'module_chapter_order_unique');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('learning_module_chapters');
        Schema::dropIfExists('learning_modules');
    }
};
