<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class VTaskColumnsGlobalInfo extends Model
{
    use HasFactory;
    public $table = 'v_task_columns_global_info';

    public $casts = [
        'cards' => 'array'
    ];
}
