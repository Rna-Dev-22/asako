<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ProductItem extends Model
{
    use HasFactory;

    protected $table = 'productitems';

    protected $fillable = [
        'designation',
        'description',
        'prix_achat',
        'prix_vente',
        'tva',
        'type_produit',
        'nombre'
    ];

    public function product()
    {
        return $this->hasOne(Product::class, 'product_id');
    }
}
