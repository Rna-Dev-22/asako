<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class TaskCard extends Model
{
    use HasFactory;

    public $fillable = [
        'name', 'task_column_id', 'description', 'start_date', 'due_datetime', 'position', 'done', 'deleted_at'
    ];

    public $casts = [
        'due_datetime' => 'datetime'
    ];

    public $timestamps = false;

    public function setCommentsAttribute($value) {
        $this->attributes['comments'] = $value;
    }
    public function setAttachmentsAttribute($value) {
        $this->attributes['attachments'] = $value;
    }
}
