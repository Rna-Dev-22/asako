<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class VTaskCardsLib extends Model
{
    use HasFactory;

    public $table = 'v_task_cards_lib';
    
    public function setCommentsAttribute($value) {
        $this->attributes['comments'] = $value;
    }
    public function setAttachmentsAttribute($value) {
        $this->attributes['attachments'] = $value;
    }
}
