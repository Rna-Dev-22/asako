<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Product extends Model
{
    use HasFactory;

    public $timestamps = false;

    protected $fillable = [
        'name', 'project_id', 'delete_at'
    ];

    protected $casts = [
        'id' => 'integer',
        'project_id' => 'integer',
        'delete_at' => 'datetime:Y-m-d H:i:s',
    ];

    public function productItem()
    {
        return $this->hasMany(ProductItem::class, 'type_produit');
    }
}
