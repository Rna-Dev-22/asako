<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class OrderCustom extends Model
{
    protected $table = 'task_card_orders';

    protected $fillable = [
        'task_card_id',
        'task_column_id',
        'project_id',
        'client_name',
        'contact_number',
        'delivery_date',
        'delivery_location',
        'product_type',
        'price',
        'quantite',
        'is_paid',
        'product_item_id',
        'client_id',
        'customer_id',
    ];

    public function project()
    {
        return $this->belongsTo(Project::class, 'project_id');
    }

    public function customUser()
    {
        return $this->belongsTo(User::class, 'customer_id');
    }

    public function productItem()
    {
        return $this->belongsTo(ProductItem::class, 'product_item_id');
    }

    public function client()
    {
        return $this->belongsTo(ShopClient::class, 'client_id');
    }
}
