<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Ce modèle est utilisé pour les nouvelles fonctionnalités d'ordre
 * afin d'éviter les conflits avec un modèle TaskCardOrder existant.
 */
class OrderCustom extends Model
{
    use HasFactory;

    /**
     * Le nom de la table dans la base de données.
     * C'est essentiel pour mapper ce modèle 'OrderCustom' à la table 'task_card_orders'.
     * @var string
     */
    protected $table = 'task_card_orders';

    protected $fillable = [
        'client_name',
        'contact_number',
        'delivery_date',
        'delivery_location',
        'product_type',
        'price',
        'quantite',
        'is_paid', // Le modèle Laravel utilisera la valeur par défaut DB (0) s'il n'est pas fourni.
        'client_id',
    ];

    /**
     * Les attributs qui doivent être castés.
     * @var array
     */
    protected $casts = [
        'delivery_date' => 'date',
        'price' => 'float',
        'quantite' => 'integer',
        'is_paid' => 'boolean',
    ];
}
