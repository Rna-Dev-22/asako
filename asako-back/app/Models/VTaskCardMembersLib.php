<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Notifications\Notifiable;

class VTaskCardMembersLib extends Model
{
    use HasFactory, Notifiable;

    public $table = "v_task_card_members_lib";
}
