<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class CashRegister extends Model
{
    use HasFactory;

    public $timestamps = false;

    public const CASH_REGISTER_PAGINATION = 6;

    public $fillable = [
        'project_id', 'name', 'created_by', 'delete_at'
    ];
}