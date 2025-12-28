<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Invoice extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'invoices';

    protected $fillable = [
        'project_id',
        'reference',
        'date',
        'client_name',
        'client_phone',
        'client_id',
        'total_amount',
        'paid_amount',
        'remaining_amount',
        'notes',
        'signatory_name', 
        'signatory_position',
    ];

    protected $casts = [
        'date' => 'date',
        'total_amount' => 'decimal:2',
        'paid_amount' => 'decimal:2',
        'remaining_amount' => 'decimal:2',
    ];

    public function project()
    {
        return $this->belongsTo(Project::class);
    }

    public function items()
    {
        return $this->hasMany(InvoiceItem::class);
    }

    public function calculateRemaining(): float
    {
        $this->remaining_amount = max($this->total_amount - $this->paid_amount, 0);
        return $this->remaining_amount;
    }

    public function setPaidAmountAttribute($value)
    {
        $this->attributes['paid_amount'] = $value;
        $this->attributes['remaining_amount'] = max($this->total_amount - $value, 0);
    }

    protected static function booted()
    {
        static::creating(function ($invoice) {
            $invoice->remaining_amount = max($invoice->total_amount - $invoice->paid_amount, 0);
        });

        static::updating(function ($invoice) {
            $invoice->remaining_amount = max($invoice->total_amount - $invoice->paid_amount, 0);
        });
    }
}
