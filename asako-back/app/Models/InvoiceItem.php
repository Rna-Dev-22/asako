<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class InvoiceItem extends Model
{
    use HasFactory;

    protected $table = 'invoice_items';

    protected $fillable = [
        'invoice_id',
        'designation',
        'unit_price',
        'quantity',
        'total',
    ];

    protected $casts = [
        'unit_price' => 'decimal:2',
        'quantity' => 'integer',
        'total' => 'decimal:2',
    ];

    /**
     * Relation : Un item appartient à une facture
     */
    public function invoice()
    {
        return $this->belongsTo(Invoice::class);
    }

    /**
     * Observer pour calculer automatiquement le total
     */
    protected static function booted()
    {
        static::creating(function ($item) {
            $item->total = $item->unit_price * $item->quantity;
        });

        static::updating(function ($item) {
            $item->total = $item->unit_price * $item->quantity;
        });
    }
}