<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class LearningModule extends Model
{
    public const LEVELS = ['fundamental', 'medium', 'expert'];

    public const STATUS_DRAFT = 'draf';

    public const STATUS_PUBLISHED = 'terbit';

    protected $fillable = [
        'created_by',
        'field',
        'level',
        'requires_programming',
        'is_programming_basic',
        'original_filename',
        'status',
        'published_at',
    ];

    protected function casts(): array
    {
        return [
            'requires_programming' => 'boolean',
            'is_programming_basic' => 'boolean',
            'published_at' => 'datetime',
        ];
    }

    public function chapters(): HasMany
    {
        return $this->hasMany(LearningModuleChapter::class)->orderBy('order_index');
    }
}
