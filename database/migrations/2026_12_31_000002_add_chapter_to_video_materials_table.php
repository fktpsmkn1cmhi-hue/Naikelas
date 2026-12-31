<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('video_materials', function (Blueprint $table) {
            $table->foreignId('learning_module_chapter_id')->nullable()->after('created_by')
                ->constrained('learning_module_chapters')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('video_materials', function (Blueprint $table) {
            $table->dropConstrainedForeignId('learning_module_chapter_id');
        });
    }
};
