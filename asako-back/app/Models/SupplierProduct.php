<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SupplierProduct extends Model
{
    use HasFactory;

    public $timestamps = false;

    protected $fillable = [
        'product_id',
        'supplier_id',
        'description', 
        'notices',
        'unit_price',
        'deleted_at'
    ];

    protected $casts = [
        'notices' => 'array',
    ];

    protected $hidden = [
        'deleted_at'
    ];

    protected $keyType = 'int';

    protected function setKeysForSaveQuery($query)
    {
        return $query->where('supplier_id', $this->getAttribute('supplier_id'))
                     ->where('product_id', $this->getAttribute('product_id'));
    }
}
