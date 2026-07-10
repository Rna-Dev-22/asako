<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class VCashMovementsDashboard extends Model
{
    use HasFactory;
    public $table = 'v_cash_movements_dashboard';
    
    protected $casts = [
        'total_profit' => 'integer',
        'total_inflow' => 'integer',
        'total_outflow' => 'integer',
        'year_movement' => 'integer',
        'month_movement' => 'integer',
        'project_id' => 'integer',
    ];
}