<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class VNbMembersInProject extends Model
{
    use HasFactory;
    public $table = 'v_nb_members_in_project';
    public $primaryKey = 'project_id';
}
