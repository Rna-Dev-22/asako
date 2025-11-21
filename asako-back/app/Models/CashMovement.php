<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class CashMovement extends Model
{
    use HasFactory;

    public $timestamps = false;

    public const CASH_MOVEMENT_PAGINATION = 75;

    public $fillable = [
        'member_id', 
        'movement_date', 
        'cash_movement_type_id', 
        'cash_register_id', 
        'product', 
        'supplier_id', 
        'quantity', 
        'unit_price',
        'discount_amount',
        'discount_percentage', 
        'total_inflow', 
        'total_outflow', 
        'project_id', 
        'deleted_at'
    ];
}
