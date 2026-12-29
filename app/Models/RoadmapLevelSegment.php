<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Storage;

class RoadmapLevelSegment extends Model
{
    public const ALLOWED_EXPRESSIONS = [
        'menjelaskan',
        'berpikir',
        'senang',
        'menyemangati',
        'netral',
        'menunjuk',
        'ide',
        'semangat',
    ];

    protected $fillable = [
        'roadmap_level_lesson_id',
        'order_index',
        'title',
        'screen_text',
        'narration_text',
        'expression',
        'image_prompt',
        'image_path',
        'audio_path',
        'status',
        'error_message',
    ];

    protected $appends = [
        'image_url',
        'audio_url',
    ];

    protected function casts(): array
    {
        return [
            'order_index' => 'integer',
        ];
    }

    public function lesson(): BelongsTo
    {
        return $this->belongsTo(RoadmapLevelLesson::class, 'roadmap_level_lesson_id');
    }

    public function getImageUrlAttribute(): ?string
    {
        return $this->image_path ? Storage::disk('public')->url($this->image_path) : null;
    }

    public function getAudioUrlAttribute(): ?string
    {
        return $this->audio_path ? Storage::disk('public')->url($this->audio_path) : null;
    }
}
