<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Models\TaskColumn; 

class TaskCard extends Model
{
    use HasFactory;

    public $fillable = [
        'name', 'task_column_id', 'description', 'start_date', 'due_datetime', 'position', 'done', 'deleted_at', 'is_linked_to_order'
    ];

    protected $casts = [
        'due_datetime' => 'datetime',
        'is_linked_to_order' => 'boolean',
        'done' =>'integer',
        'task-column-id' =>'integer'
    ];

    public $timestamps = false;

     public function taskColumn()
    {
        return $this->belongsTo(TaskColumn::class, 'task_column_id');
    }

    public function setCommentsAttribute($value) {
        $this->attributes['comments'] = $value;
    }
    public function setAttachmentsAttribute($value) {
        $this->attributes['attachments'] = $value;
    }
}
