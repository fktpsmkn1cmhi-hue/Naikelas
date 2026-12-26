<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->text('bio')->nullable()->after('avatar');
            $table->string('avatar_url')->nullable()->after('bio');
            $table->string('phone', 20)->nullable()->after('avatar_url');
            $table->string('education_level')->nullable()->after('phone');
            $table->unsignedSmallInteger('graduation_year')->nullable()->after('education_level');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['bio', 'avatar_url', 'phone', 'education_level', 'graduation_year']);
        });
    }
};
