<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class StudentPayment extends Model
{
    protected $fillable = [
        'student_id', 
        'training_id',
        'promotion_id', 
        'amount', 
        'payment_date',
        'payment_method',
        'payment_note',
        'recorded_by',
    ];

    protected $casts = [
        'payment_date' => 'datetime',
        'amount' => 'decimal:2',
        'student_id' => 'integer',
        'training_id' => 'integer',
        'promotion_id' => 'integer',
        'recorded_by' => 'integer',
    ];

    public function student()
    {
        return $this->belongsTo(Student::class);
    }

    public function training()
    {
        return $this->belongsTo(Training::class);
    }

    public function recordedBy()
    {
        return $this->belongsTo(User::class, 'recorded_by');
    }

    public function promotion()   
    {
        return $this->belongsTo(Promotion::class);
    }
}
