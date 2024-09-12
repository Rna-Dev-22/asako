<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class TaskCardMember extends Model
{
    use HasFactory;

    public $fillable = [
        'user_id', 'task_card_id', 'deleted_at'
    ];

    public $timestamps = false;


    protected function setKeysForSaveQuery($query)
    {
        return $query->where('task_card_id', $this->getAttribute('task_card_id'))
                     ->where('user_id', $this->getAttribute('user_id'));
    }
}
