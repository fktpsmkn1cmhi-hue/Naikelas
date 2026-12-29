<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Storage;

class VideoMaterialSegment extends Model
{
    public const ALLOWED_EXPRESSIONS = [
        'netral',
        'menunjuk',
        'ide',
        'semangat',
        'berpikir',
    ];

    protected $fillable = [
        'video_material_id',
        'order_index',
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

    public function videoMaterial(): BelongsTo
    {
        return $this->belongsTo(VideoMaterial::class);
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
