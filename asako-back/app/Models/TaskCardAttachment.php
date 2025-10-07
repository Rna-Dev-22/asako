<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class TaskCardAttachment extends Model
{
    use HasFactory, SoftDeletes;
    protected $dates = ['deleted_at'];
    public $fillable = [
        'user_id', 'task_card_id', 'attachment', 'filename' , 'send_at'];

    public $timestamps = false;
}
