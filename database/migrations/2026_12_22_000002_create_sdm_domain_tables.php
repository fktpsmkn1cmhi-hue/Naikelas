<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('sdm_surveys', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('phone', 32)->nullable();
            $table->string('background', 120)->nullable();
            $table->string('major', 120)->nullable();
            $table->string('interest', 150)->nullable();
            $table->json('skills')->nullable();
            $table->string('career_goal', 180)->nullable();
            $table->string('weekly_hours', 80)->nullable();
            $table->json('raw_answers')->nullable();
            $table->timestamps();

            $table->index(['user_id', 'created_at']);
        });

        Schema::create('sdm_roadmaps', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->unsignedInteger('version')->default(1);
            $table->string('track_name', 150);
            $table->string('career_goal', 180);
            $table->string('weekly_hours', 80)->nullable();
            $table->unsignedTinyInteger('total_weeks')->default(8);
            $table->text('summary')->nullable();
            $table->text('revision_note')->nullable();
            $table->json('levels');
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->index(['user_id', 'version']);
            $table->index(['user_id', 'is_active']);
        });

        Schema::create('sdm_portfolios', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('title', 180);
            $table->string('track_name', 150)->nullable();
            $table->string('artifact_type', 32)->default('link');
            $table->string('artifact_url', 500)->nullable();
            $table->text('description')->nullable();
            $table->json('skills')->nullable();
            $table->json('projects')->nullable();
            $table->string('docx_path', 500)->nullable();
            $table->timestamps();

            $table->index(['user_id', 'created_at']);
        });

        Schema::create('sdm_vendor_applications', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('vendor_id', 80);
            $table->string('vendor_name', 160);
            $table->string('job_id', 80)->nullable();
            $table->string('job_title', 180);
            $table->json('submitted_payload')->nullable();
            $table->string('status', 32)->default('submitted');
            $table->timestamps();

            $table->index(['user_id', 'vendor_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sdm_vendor_applications');
        Schema::dropIfExists('sdm_portfolios');
        Schema::dropIfExists('sdm_roadmaps');
        Schema::dropIfExists('sdm_surveys');
    }
};
