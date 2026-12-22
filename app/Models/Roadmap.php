<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Roadmap extends Model
{
    protected $fillable = [
        'user_id',
        'survey_id',
        'version',
        'track_name',
        'career_goal',
        'weekly_hours',
        'weekly_target_sessions',
        'total_weeks',
        'revision_note',
        'approved',
        'summary',
        'target_job_match',
    ];

    protected function casts(): array
    {
        return [
            'version' => 'integer',
            'weekly_target_sessions' => 'integer',
            'total_weeks' => 'integer',
            'approved' => 'boolean',
            'target_job_match' => 'array',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function survey(): BelongsTo
    {
        return $this->belongsTo(Survey::class);
    }

    public function levels(): HasMany
    {
        return $this->hasMany(RoadmapLevel::class)->orderBy('level');
    }
}
