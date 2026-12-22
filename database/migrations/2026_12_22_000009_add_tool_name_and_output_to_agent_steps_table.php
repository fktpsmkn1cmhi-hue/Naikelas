<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('agent_steps', function (Blueprint $table) {
            $table->string('tool_name')->nullable()->after('title');
            $table->json('output')->nullable()->after('summary');
        });
    }

    public function down(): void
    {
        Schema::table('agent_steps', function (Blueprint $table) {
            $table->dropColumn(['tool_name', 'output']);
        });
    }
};
