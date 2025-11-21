<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Models\TaskColumn;
use App\Models\TaskCardOrder;
use Illuminate\Database\Eloquent\Relations\HasOne;

class TaskCard extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'task_column_id',
        'description',
        'start_date',
        'due_datetime',
        'position',
        'done',
        'deleted_at',
        'is_linked_to_order',
    ];

    protected $casts = [
        'due_datetime' => 'datetime',
        'is_linked_to_order' => 'boolean',
        'done' => 'integer',
        'task_column_id' => 'integer',
    ];

    public $timestamps = false;

    /**
     * Relation : la carte appartient à une colonne
     */
    public function taskColumn()
    {
        return $this->belongsTo(TaskColumn::class, 'task_column_id');
    }

    /**
     * Relation : une carte peut avoir une commande associée
     */
    public function order(): HasOne
    {
        return $this->hasOne(TaskCardOrder::class, 'task_card_id', 'id');
    }
    
    public function setCommentsAttribute($value)
    {
        $this->attributes['comments'] = $value;
    }

    public function setAttachmentsAttribute($value)
    {
        $this->attributes['attachments'] = $value;
    }

    public function responsibles()
    {
        return $this->belongsToMany(
            User::class, 
            'task_card_responsible_members',
            'task_card_id',                  
            'user_id'  
        )                    
        ->withPivot('point'); 
    }

}
