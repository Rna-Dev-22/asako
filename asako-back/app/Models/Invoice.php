<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Invoice extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'invoices';

    /**
     * Les colonnes qui peuvent être assignées en masse.
     */
    protected $fillable = [
        'project_id',
        'reference',
        'date',
        'client_name',
        'total_amount',
        'paid_amount',
        'remaining_amount',
        'notes',
    ];

    /**
     * Les colonnes à caster automatiquement.
     */
    protected $casts = [
        'date' => 'date',
        'total_amount' => 'decimal:2',
        'paid_amount' => 'decimal:2',
        'remaining_amount' => 'decimal:2',
    ];

    /**
     * Relation avec le projet.
     */
    public function project()
    {
        return $this->belongsTo(Project::class);
    }

    /**
     * Calculer automatiquement le reste à payer.
     */
    public function calculateRemaining(): float
    {
        $this->remaining_amount = max($this->total_amount - $this->paid_amount, 0);
        return $this->remaining_amount;
    }

    /**
     * Mutator pour mettre à jour le montant payé et recalculer le reste.
     */
    public function setPaidAmountAttribute($value)
    {
        $this->attributes['paid_amount'] = $value;
        $this->attributes['remaining_amount'] = max($this->total_amount - $value, 0);
    }

    /**
     * Observer automatique lors de la création ou de la mise à jour.
     */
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
