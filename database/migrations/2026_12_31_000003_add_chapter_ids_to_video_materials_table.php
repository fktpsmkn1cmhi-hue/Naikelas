<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('video_materials', function (Blueprint $table) {
            $table->json('chapter_ids')->nullable()->after('learning_module_chapter_id');
        });
    }

    public function down(): void
    {
        Schema::table('video_materials', function (Blueprint $table) {
            $table->dropColumn('chapter_ids');
        });
    }
};
