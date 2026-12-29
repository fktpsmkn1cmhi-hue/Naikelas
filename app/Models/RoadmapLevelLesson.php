<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class RoadmapLevelLesson extends Model
{
    public const STATUS_PENDING = 'pending';

    public const STATUS_PROCESSING = 'processing';

    public const STATUS_READY = 'ready';

    public const STATUS_FAILED = 'failed';

    protected $fillable = [
        'roadmap_level_id',
        'status',
        'segments_json',
        'total_segments',
        'completed_segments',
        'error_message',
    ];

    protected function casts(): array
    {
        return [
            'segments_json' => 'array',
            'total_segments' => 'integer',
            'completed_segments' => 'integer',
        ];
    }

    public function roadmapLevel(): BelongsTo
    {
        return $this->belongsTo(RoadmapLevel::class);
    }

    public function segments(): HasMany
    {
        return $this->hasMany(RoadmapLevelSegment::class)->orderBy('order_index');
    }
}
