<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('roadmap_levels', function (Blueprint $table) {
            $table->id();
            $table->foreignId('roadmap_id')->constrained()->cascadeOnDelete();
            $table->unsignedTinyInteger('level');
            $table->string('title');
            $table->json('target_skills');
            $table->unsignedInteger('weeks');
            $table->string('status')->default('locked');
            $table->text('description');
            $table->text('koko_reason');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('roadmap_levels');
    }
};
