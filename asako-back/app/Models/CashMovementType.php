<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class CashMovementType extends Model
{
    use HasFactory;

    public const CASH_MOVEMENT_TYPE_PAGINATE = 6;
    /**
     * Définie les entrées et les sorties dans le systèmes
     */
    public const CASH_MOVEMENT_TYPE_DEFINITION = 10;

    public $timestamps = false;

    public $fillable = [
        'name', 'movement', 'project_id', 'delete_at'
    ];
}
