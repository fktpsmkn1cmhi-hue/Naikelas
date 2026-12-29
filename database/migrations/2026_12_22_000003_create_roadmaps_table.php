<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('roadmaps', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('survey_id')->nullable()->constrained()->cascadeOnDelete();
            $table->unsignedInteger('version')->default(1);
            $table->string('track_name');
            $table->string('career_goal');
            $table->string('weekly_hours');
            $table->unsignedTinyInteger('weekly_target_sessions');
            $table->unsignedInteger('total_weeks');
            $table->text('revision_note')->nullable();
            $table->boolean('approved')->default(false);
            $table->text('summary');
            $table->json('target_job_match');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('roadmaps');
    }
};
