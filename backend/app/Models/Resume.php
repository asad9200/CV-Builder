<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Resume extends Model
{
    protected $guarded = [];
    protected $casts = [
        'sections_order' => 'array',
    ];

    /**
     * Get the user who owns this resume.
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get all sections for this resume.
     */
    public function sections()
    {
        return $this->hasMany(ResumeSection::class, 'session_id', 'session_id');
    }
}
