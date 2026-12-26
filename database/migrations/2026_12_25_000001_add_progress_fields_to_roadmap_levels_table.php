<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('roadmap_levels', function (Blueprint $table) {
            $table->boolean('is_completed')->default(false)->after('koko_reason');
            $table->timestamp('completed_at')->nullable()->after('is_completed');
            $table->unsignedTinyInteger('score')->nullable()->after('completed_at');
        });
    }

    public function down(): void
    {
        Schema::table('roadmap_levels', function (Blueprint $table) {
            $table->dropColumn(['is_completed', 'completed_at', 'score']);
        });
    }
};
