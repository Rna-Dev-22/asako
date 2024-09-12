<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class VTaskCardFullInfo extends Model
{
    use HasFactory;

    public $table = "v_task_card_full_info";

    public $casts = [
        'comments' => 'array',
        'attachments' => 'array'
    ];
}
