<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class TaskCardOrder extends Model
{
    use HasFactory;

    protected $table = 'task_card_orders';

    protected $fillable = [
        'task_card_id',
        'task_column_id',
        'client_id', 
        'client_name',
        'contact_number',
        'delivery_date',
        'delivery_location',
        'product_type',
        'price',
        'is_paid',
    ];

    protected $casts = [
        'is_paid' => 'boolean',
    ];

    /**
     * Relation : cette commande est liée à une carte (tâche)
     */
    public function taskCard()
    {
        return $this->belongsTo(TaskCard::class);
    }

    /**
     * Relation : cette commande est liée à une colonne de tâche
     */
    public function taskColumn()
    {
        return $this->belongsTo(TaskColumn::class);
    }

    /**
     * Relation : cette commande appartient à un client (ShopClient)
     */
    public function client()
    {
        return $this->belongsTo(ShopClient::class, 'client_id');
    }
}
