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
        'type_produit', // FK vers products.id
        'nombre',
        'delete_at'
    ];

    public function product()
    {
        return $this->belongsTo(Product::class, 'type_produit');
    }
}

