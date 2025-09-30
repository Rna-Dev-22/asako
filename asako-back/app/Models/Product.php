<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Product extends Model
{
    use HasFactory;

    public $timestamps = false;

    protected $fillable = [
        'name', 'project_id', 'product_id'
    ];

    public function productItem()
    {
        return $this->belongsTo(ProductItem::class, 'product_id');
    }
}
