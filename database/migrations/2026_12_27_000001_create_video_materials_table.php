<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('video_materials', function (Blueprint $table) {
            $table->id();
            $table->foreignId('created_by')->constrained('users')->cascadeOnDelete();
            $table->string('title');
            $table->longText('source_content');
            $table->string('status', 20)->default('diproses')->index(); // diproses | draf | terbit | gagal
            $table->json('script_json')->nullable();
            $table->unsignedInteger('total_segments')->default(0);
            $table->unsignedInteger('completed_segments')->default(0);
            $table->text('error_message')->nullable();
            $table->timestamp('published_at')->nullable();
            $table->timestamps();
        });

        Schema::create('video_material_segments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('video_material_id')->constrained('video_materials')->cascadeOnDelete();
            $table->unsignedInteger('order_index');
            $table->text('narration_text');
            $table->string('expression', 30)->default('netral'); // ramah|netral|semangat|berpikir|kaget|menunjuk
            $table->text('image_prompt');
            $table->string('image_path')->nullable();
            $table->string('audio_path')->nullable();
            $table->string('status', 20)->default('pending'); // pending | done | failed
            $table->text('error_message')->nullable();
            $table->timestamps();

            $table->unique(['video_material_id', 'order_index']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('video_material_segments');
        Schema::dropIfExists('video_materials');
    }
};
