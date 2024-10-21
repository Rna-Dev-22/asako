<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class VOrdersFullInfo extends Model
{
    use HasFactory;

    public $table = 'v_orders_full_info';

    public $casts = [
        'products' => 'array'
    ];    
}
