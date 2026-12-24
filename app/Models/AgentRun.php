<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class AgentRun extends Model
{
    public const STATUS_RUNNING = 'running';

    public const STATUS_WAITING_APPROVAL = 'waiting_approval';

    public const STATUS_COMPLETED = 'completed';

    public const STATUS_REJECTED = 'rejected';

    public const STATUS_FAILED = 'failed';

    protected $fillable = [
        'user_id',
        'goal_text',
        'target_role',
        'track_name',
        'agent_role',
        'status',
        'turn_count',
        'max_turns',
        'conversation_history',
        'final_output',
    ];

    protected function casts(): array
    {
        return [
            'turn_count' => 'integer',
            'max_turns' => 'integer',
            'conversation_history' => 'array',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function steps(): HasMany
    {
        return $this->hasMany(AgentStep::class)->orderBy('order');
    }

    public function approvals(): HasMany
    {
        return $this->hasMany(AgentApproval::class);
    }
}
