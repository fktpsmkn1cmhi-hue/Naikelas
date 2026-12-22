<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class JobListing extends Model
{
    protected $table = 'jobs_listing';

    protected $fillable = [
        'title',
        'company',
        'location',
        'type',
        'description',
        'track',
        'salary',
        'source',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
        ];
    }
}
