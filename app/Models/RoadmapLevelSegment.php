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

    public const VISUAL_CHAPTER_IMAGE = 'chapter_image';

    public const VISUAL_REUSE_CHAPTER_IMAGE = 'reuse_chapter_image';

    public const VISUAL_EXTRA_IMAGE = 'extra_image';

    public const VISUAL_CODE = 'code';

    public const ALLOWED_VISUAL_TYPES = [
        self::VISUAL_CHAPTER_IMAGE,
        self::VISUAL_REUSE_CHAPTER_IMAGE,
        self::VISUAL_EXTRA_IMAGE,
        self::VISUAL_CODE,
    ];

    protected $fillable = [
        'roadmap_level_lesson_id',
        'order_index',
        'chapter_index',
        'title',
        'screen_text',
        'narration_text',
        'expression',
        'visual_type',
        'image_prompt',
        'code_snippet',
        'code_language',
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
            'chapter_index' => 'integer',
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
