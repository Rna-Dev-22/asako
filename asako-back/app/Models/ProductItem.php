<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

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
        'nombre',
        'delete_at'
    ];

    public function product()
    {
        return $this->hasOne(Product::class, 'product_id');
    }
}
