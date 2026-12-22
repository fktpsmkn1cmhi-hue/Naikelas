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
    ];

    protected function casts(): array
    {
        return [
            'level' => 'integer',
            'target_skills' => 'array',
            'weeks' => 'integer',
        ];
    }

    public function roadmap(): BelongsTo
    {
        return $this->belongsTo(Roadmap::class);
    }
}
