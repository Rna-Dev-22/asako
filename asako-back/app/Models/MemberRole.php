<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class MemberRole extends Model
{
    use HasFactory;

    public $timestamps = false;

    public $fillable = [
        'role_id', 'member_id'
    ];

    protected function setKeysForSaveQuery($query)
    {
        return $query->where('role_id', $this->getAttribute('role_id'))
                     ->where('member_id', $this->getAttribute('member_id'));
    }
}
