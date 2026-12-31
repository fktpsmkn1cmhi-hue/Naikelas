<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PlacementAttempt extends Model
{
    protected $fillable = [
        'user_id',
        'field',
        'category',
        'score',
        'total',
        'passed',
        'assigned_level',
        'include_programming_basic',
        'answers',
    ];

    protected function casts(): array
    {
        return [
            'score' => 'integer',
            'total' => 'integer',
            'passed' => 'boolean',
            'include_programming_basic' => 'boolean',
            'answers' => 'array',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
