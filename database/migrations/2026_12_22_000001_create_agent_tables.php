<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('agent_runs', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->text('goal_text')->nullable();
            $table->string('target_role')->nullable();
            $table->string('track_name')->nullable();
            $table->string('agent_role', 40)->nullable();
            $table->string('status', 32)->default('pending');
            $table->unsignedTinyInteger('turn_count')->default(0);
            $table->unsignedTinyInteger('max_turns')->default(6);
            $table->json('conversation_history')->nullable();
            $table->longText('final_output')->nullable();
            $table->timestamps();

            $table->index(['user_id', 'status']);
            $table->index(['user_id', 'agent_role', 'created_at']);
        });

        Schema::create('agent_steps', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('agent_run_id')->constrained('agent_runs')->cascadeOnDelete();
            $table->unsignedTinyInteger('order')->nullable();
            $table->unsignedSmallInteger('step_order')->nullable();
            $table->string('title')->nullable();
            $table->string('tool_name', 80)->nullable();
            $table->string('status', 32)->default('pending');
            $table->text('summary')->nullable();
            $table->json('output')->nullable();
            $table->json('tool_args')->nullable();
            $table->json('tool_result')->nullable();
            $table->timestamps();

            $table->index(['agent_run_id', 'step_order']);
            $table->index(['agent_run_id', 'status']);
        });

        Schema::create('agent_approvals', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('agent_run_id')->constrained('agent_runs')->cascadeOnDelete();
            $table->foreignId('agent_step_id')->constrained('agent_steps')->cascadeOnDelete();
            $table->string('tool_name', 80);
            $table->json('payload_preview')->nullable();
            $table->string('decision', 32)->default('pending');
            $table->timestamp('decided_at')->nullable();
            $table->timestamps();

            $table->index(['agent_run_id', 'decision']);
            $table->index('agent_step_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('agent_approvals');
        Schema::dropIfExists('agent_steps');
        Schema::dropIfExists('agent_runs');
    }
};
