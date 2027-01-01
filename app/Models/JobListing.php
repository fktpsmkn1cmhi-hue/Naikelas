<?php

namespace App\Models;

use Database\Factories\JobListingFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class JobListing extends Model
{
    /** @use HasFactory<JobListingFactory> */
    use HasFactory;

    protected $table = 'jobs_listing';

    protected $fillable = [
        'title',
        'company',
        'location',
        'type',
        'description',
        'track',
        'required_skills',
        'salary',
        'cover_image_url',
        'apply_url',
        'source',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'required_skills' => 'array',
            'is_active' => 'boolean',
        ];
    }

    /**
     * Filter hanya lowongan yang aktif.
     *
     * @param  Builder<JobListing>  $query
     * @return Builder<JobListing>
     */
    public function scopeActive(Builder $query): Builder
    {
        return $query->where('is_active', true);
    }

    /**
     * Filter lowongan berdasarkan track karier.
     *
     * @param  Builder<JobListing>  $query
     * @return Builder<JobListing>
     */
    public function scopeByTrack(Builder $query, string $track): Builder
    {
        return $query->where('track', $track);
    }
}
