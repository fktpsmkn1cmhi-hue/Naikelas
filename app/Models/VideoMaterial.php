<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class VideoMaterial extends Model
{
    public const STATUS_PROCESSING = 'diproses';

    public const STATUS_DRAFT = 'draf';

    public const STATUS_PUBLISHED = 'terbit';

    public const STATUS_FAILED = 'gagal';

    protected $fillable = [
        'created_by',
        'learning_module_chapter_id',
        'chapter_ids',
        'title',
        'source_content',
        'status',
        'script_json',
        'total_segments',
        'completed_segments',
        'error_message',
        'published_at',
    ];

    protected function casts(): array
    {
        return [
            'script_json' => 'array',
            'chapter_ids' => 'array',
            'total_segments' => 'integer',
            'completed_segments' => 'integer',
            'published_at' => 'datetime',
        ];
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function segments(): HasMany
    {
        return $this->hasMany(VideoMaterialSegment::class)->orderBy('order_index');
    }
}
