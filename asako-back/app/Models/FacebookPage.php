<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class FacebookPage extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'user_id',
        'page_id',
        'page_name',
        'page_access_token'
    ];
}
