<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

class AgentStep extends Model
{
    public const STATUS_PENDING = 'pending';

    public const STATUS_WAITING_APPROVAL = 'waiting_approval';

    public const STATUS_COMPLETED = 'completed';

    public const STATUS_REJECTED = 'rejected';

    public const STATUS_FAILED = 'failed';

    protected $fillable = [
        'agent_run_id',
        'order',
        'step_order',
        'title',
        'tool_name',
        'tool_args',
        'tool_result',
        'status',
        'summary',
        'output',
    ];

    protected function casts(): array
    {
        return [
            'order' => 'integer',
            'step_order' => 'integer',
            'tool_args' => 'array',
            'tool_result' => 'array',
            'output' => 'array',
        ];
    }

    public function run(): BelongsTo
    {
        return $this->belongsTo(AgentRun::class, 'agent_run_id');
    }

    public function agentRun(): BelongsTo
    {
        return $this->belongsTo(AgentRun::class, 'agent_run_id');
    }

    public function approval(): HasOne
    {
        return $this->hasOne(AgentApproval::class);
    }
}
