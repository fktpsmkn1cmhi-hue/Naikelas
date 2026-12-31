<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('roadmap_level_segments', function (Blueprint $table) {
            if (! Schema::hasColumn('roadmap_level_segments', 'chapter_index')) {
                $table->unsignedInteger('chapter_index')->default(1)->after('order_index');
            }
            if (! Schema::hasColumn('roadmap_level_segments', 'visual_type')) {
                $table->string('visual_type', 30)->default('chapter_image')->after('expression');
            }
            if (! Schema::hasColumn('roadmap_level_segments', 'code_snippet')) {
                $table->longText('code_snippet')->nullable()->after('image_prompt');
            }
            if (! Schema::hasColumn('roadmap_level_segments', 'code_language')) {
                $table->string('code_language', 40)->nullable()->after('code_snippet');
            }
            $table->text('image_prompt')->nullable()->change();
        });
    }

    public function down(): void
    {
        Schema::table('roadmap_level_segments', function (Blueprint $table) {
            $drop = array_values(array_filter(
                ['chapter_index', 'visual_type', 'code_snippet', 'code_language'],
                fn (string $col) => Schema::hasColumn('roadmap_level_segments', $col)
            ));
            if ($drop !== []) {
                $table->dropColumn($drop);
            }
        });
    }
};
