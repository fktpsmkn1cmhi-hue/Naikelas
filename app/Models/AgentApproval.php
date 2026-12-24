<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AgentApproval extends Model
{
    public const DECISION_PENDING = 'pending';

    public const DECISION_APPROVED = 'approved';

    public const DECISION_REJECTED = 'rejected';

    protected $fillable = [
        'agent_run_id',
        'agent_step_id',
        'tool_name',
        'payload_preview',
        'decision',
        'decided_at',
    ];

    protected function casts(): array
    {
        return [
            'payload_preview' => 'array',
            'decided_at' => 'datetime',
        ];
    }

    public function run(): BelongsTo
    {
        return $this->belongsTo(AgentRun::class, 'agent_run_id');
    }

    public function step(): BelongsTo
    {
        return $this->belongsTo(AgentStep::class, 'agent_step_id');
    }
}
