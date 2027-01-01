<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('jobs_listing', function (Blueprint $table) {
            if (! Schema::hasColumn('jobs_listing', 'required_skills')) {
                $table->json('required_skills')->nullable()->after('track');
            }

            if (! Schema::hasColumn('jobs_listing', 'cover_image_url')) {
                $table->string('cover_image_url')->nullable()->after('salary');
            }

            if (! Schema::hasColumn('jobs_listing', 'apply_url')) {
                $table->string('apply_url')->nullable()->after('cover_image_url');
            }

            // Kolom 'description' sudah ada sejak migrasi pembuatan tabel -> dilewati.
        });
    }

    public function down(): void
    {
        Schema::table('jobs_listing', function (Blueprint $table) {
            foreach (['required_skills', 'cover_image_url', 'apply_url'] as $column) {
                if (Schema::hasColumn('jobs_listing', $column)) {
                    $table->dropColumn($column);
                }
            }
        });
    }
};
