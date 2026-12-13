<?php

namespace App\Models;

use Carbon\Carbon;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

/**
 * Pas de cast sur `contact` : ce modèle le stocke en chaîne JSON.
 * Type déclaré explicitement car App\Models\User (même table « users ») le caste
 * en array, et Larastan 1.x mélange les casts des modèles d'une même table selon
 * l'ordre d'analyse (erreurs aléatoires en CI).
 *
 * @property string|null $contact
 */
class UserCustom extends Model
{
    use HasFactory, SoftDeletes;

    public $timestamps = false;

    protected $table = 'users';

    protected $fillable = [
        'first_name',
        'last_name',
        'mail',
        'contact',
        'adresse',
        'password',
        'role',
        'custom_token',
        'custom_token_expires_at',
        'new_mail',
        'email_otp_code',
        'email_otp_expires_at',
    ];

    protected $hidden = [
        'password',
        'custom_token',
        'email_otp_code',
    ];

    protected $casts = [
        'custom_token_expires_at' => 'datetime',
        'email_otp_expires_at' => 'datetime',
    ];

    protected $appends = ['contact_clean'];

    public function getContactCleanAttribute()
    {
        return json_decode($this->contact, true) ?? $this->contact;
    }

    public static function generateToken()
    {
        return hash('sha256', Str::random(60));
    }

    public static function generateTokenWithExpiry()
    {
        return [
            'token' => self::generateToken(),
            'expires_at' => Carbon::now()->addSeconds(3600),
        ];
    }

    public function isTokenExpired()
    {
        return $this->custom_token_expires_at && $this->custom_token_expires_at->isPast();
    }
}
