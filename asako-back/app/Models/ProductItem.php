<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ProductItem extends Model
{
    use HasFactory;

    protected $table = 'product_items';

    protected $fillable = [
        'designation',
        'description',
        'prix_achat',
        'prix_vente',
        'tva',
        'type_produit',
        'nombre',
        'delete_at',
        'picture'
    ];

    protected $casts = [
        'id' => 'integer',
        'type_produit' => 'integer',
        'nombre' => 'integer',
        'prix_achat' => 'decimal:2',
        'prix_vente' => 'decimal:2',
        'tva' => 'decimal:2',
        'delete_at' => 'datetime:Y-m-d H:i:s',
        'created_at' => 'datetime:Y-m-d H:i:s',
        'updated_at' => 'datetime:Y-m-d H:i:s',
    ];

    public function product()
    {
        return $this->belongsTo(Product::class, 'type_produit');
    }
}

