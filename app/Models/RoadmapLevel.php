<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RoadmapLevel extends Model
{
    protected $fillable = [
        'roadmap_id',
        'level',
        'title',
        'target_skills',
        'weeks',
        'status',
        'description',
        'koko_reason',
        'is_completed',
        'completed_at',
        'score',
    ];

    protected function casts(): array
    {
        return [
            'level' => 'integer',
            'target_skills' => 'array',
            'weeks' => 'integer',
            'is_completed' => 'boolean',
            'completed_at' => 'datetime',
            'score' => 'integer',
        ];
    }

    public function roadmap(): BelongsTo
    {
        return $this->belongsTo(Roadmap::class);
    }
}
