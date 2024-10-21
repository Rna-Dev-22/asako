<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Order extends Model
{
    use HasFactory;

    public $timestamps = false;

    public const ORDER_STATUS_CANCELLED = 2;
    public const ORDER_STATUS_PENDING = 5;
    public const ORDER_STATUS_PROCESSING = 11;
    public const ORDER_STATUS_DELIVRABLE = 15;
    public const ORDER_STATUS_DELIVERED = 20;

    public $fillable = [
        'project_id',
        'member_id',
        'client_name',
        'contact', 
        'products',
        'notice',
        'delivery_date',
        'location',
        'is_paid',
        'created_at',
        'total_price',
        'state',
        'client_facebook_link'
    ];

    public $casts = [
        'products' => 'array',
        'products.state' => 'int',
        'created_at' => 'datetime'
    ];
}
