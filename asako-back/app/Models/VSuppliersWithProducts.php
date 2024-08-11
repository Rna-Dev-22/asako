<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class VSuppliersWithProducts extends Model
{
    use HasFactory;
    public $table = "v_suppliers_with_products";

    protected $casts = [
        'contact' => 'array',
        'products' => 'array'
    ];
}
