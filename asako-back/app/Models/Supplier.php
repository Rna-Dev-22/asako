<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Supplier extends Model
{
    use HasFactory;

    public $timestamps = false;
    public const SUPPLIER_PAGINATION = 16;

    protected $fillable = [
        'name', 'location', 'contact', 'opening_time', 'project_id'
    ];

    protected $casts = [
        'contact' => 'array', 
    ];
}
