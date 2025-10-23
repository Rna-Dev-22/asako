<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ShopClient extends Model
{
    use HasFactory;

    protected $dates = ['deleted_at'];

    protected $table = 'shop_clients';

    protected $fillable = [
        'project_id',
        'nom',
        'email',
        'telephone',
        'adresse',
    ];

    /**
     * Un client appartient à un projet (type boutique).
     */
    public function project()
    {
        return $this->belongsTo(Project::class);
    }

    /**
     * Un client peut avoir plusieurs commandes de cartes.
     */
    public function orders()
    {
        return $this->hasMany(TaskCardOrder::class, 'client_id');
    }
}
