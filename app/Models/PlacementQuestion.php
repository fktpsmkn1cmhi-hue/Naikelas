<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PlacementQuestion extends Model
{
    public const CATEGORY_PROGRAMMING_BASIC = 'programming_basic';

    public const CATEGORY_INTERMEDIATE = 'intermediate';

    public const CATEGORY_EXPERT = 'expert';

    public const CATEGORIES = [
        self::CATEGORY_PROGRAMMING_BASIC,
        self::CATEGORY_INTERMEDIATE,
        self::CATEGORY_EXPERT,
    ];

    protected $fillable = [
        'created_by',
        'field',
        'category',
        'question',
        'options',
        'correct_index',
    ];

    protected function casts(): array
    {
        return [
            'options' => 'array',
            'correct_index' => 'integer',
        ];
    }
}
