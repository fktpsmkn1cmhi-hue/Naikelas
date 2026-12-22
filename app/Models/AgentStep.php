<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AgentStep extends Model
{
    protected $fillable = [
        'agent_run_id',
        'order',
        'title',
        'tool_name',
        'status',
        'summary',
        'output',
    ];

    protected function casts(): array
    {
        return [
            'order' => 'integer',
            'output' => 'array',
        ];
    }

    public function agentRun(): BelongsTo
    {
        return $this->belongsTo(AgentRun::class);
    }
}
