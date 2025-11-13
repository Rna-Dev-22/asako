<?php

namespace App\Repositories;

use App\Models\UserCustom;
use Illuminate\Support\Facades\Hash;
use Carbon\Carbon;
use App\Models\User;

class UserCustomRepository
{
    public function create(array $data): UserCustom
    {
        $tokenData = UserCustom::generateTokenWithExpiry();
        
        return UserCustom::create([
            'first_name'   => $data['first_name'],
            'last_name'    => $data['last_name'],
            'mail'         => $data['mail'],
            'password'     => Hash::make($data['password']),
            'contact'      => isset($data['contact']) ? json_encode($data['contact']) : null,
            'adresse'      => $data['adresse'] ?? null,
            'custom_token' => $tokenData['token'],
            'role'=> User::ROLE_CUSTOMER,
            'custom_token_expires_at' => $tokenData['expires_at'],
        ]);
    }

    public function findByMail(string $mail): ?UserCustom
    {
        return UserCustom::where('mail', $mail)
            ->whereNull('deleted_at') 
            ->first();
    }

    public function findByToken(string $token): ?UserCustom
    {
        return UserCustom::where('custom_token', $token)
            ->whereNull('deleted_at') 
            ->first();
    }

    public function attemptLogin(UserCustom $user, string $password): array|bool
    {
        if (Hash::check($password, $user->password)) {
            $tokenData = UserCustom::generateTokenWithExpiry();

            $user->update([
                'custom_token' => $tokenData['token'],
                'custom_token_expires_at' => $tokenData['expires_at'],
            ]);

            return [
                'user' => $user,
                'token' => $tokenData['token'],
                'expires_at' => $tokenData['expires_at'],
            ];
        }
        return false;
    }

    public function invalidateToken(UserCustom $user): void
    {
        $user->custom_token = null;
        $user->custom_token_expires_at = null; 
        $user->save();
    }

    public function extendTokenExpiration(UserCustom $user): void
    {
        $user->update([
            'custom_token_expires_at' => Carbon::now()->addSeconds(3600),
        ]);
    }

    public function updateProfile(UserCustom $user, array $data): bool
    {
        if (isset($data['contact']) && !is_string($data['contact'])) {
            $data['contact'] = json_encode($data['contact']);
        } elseif (isset($data['contact']) && is_string($data['contact'])) {
            $data['contact'] = json_encode($data['contact']);
        }
        
        return $user->update($data);
    }

    public function updatePassword(UserCustom $user, string $newPassword): bool
    {
        return $user->update([
            'password' => Hash::make($newPassword),
        ]);
    }

    public function findUserWithPendingMail(string $newMail, int $currentUserId): ?UserCustom
    {
        return UserCustom::where('new_mail', $newMail)
            ->where('id', '!=', $currentUserId)
            ->first();
    }

    public function initiateEmailChange(UserCustom $user, string $newMail, int $expirationMinutes = 10): array
    {
        $otp = (string) random_int(100000, 999999);
        $expiresAt = now()->addMinutes($expirationMinutes);

        $user->update([
            'new_mail' => $newMail,
            'email_otp_code' => $otp,
            'email_otp_expires_at' => $expiresAt,
        ]);

        return [
            'otp' => $otp,
            'expirationMinutes' => $expirationMinutes,
            'expiresAt' => $expiresAt,
        ];
    }

    public function findActiveByMailUser(string $mail): ?UserCustom
    {
        return UserCustom::where('mail', $mail)
                        ->whereNull('deleted_at')
                        ->first();
    }

    public function updatePersonalInfoForAdmin(int $idCustomer, array $data): ?UserCustom
    {
        $user = UserCustom::where('id', $idCustomer)
            ->whereNull('deleted_at')
            ->first();

        if (!$user) {
            return null;
        }

        if (isset($data['first_name'])) {
            $user->first_name = $data['first_name'];
        }
        if (isset($data['last_name'])) {
            $user->last_name = $data['last_name'];
        }
        if (isset($data['mail'])) {
            $user->mail = $data['mail'];
        }
        if (isset($data['contact'])) {
            if (is_string($data['contact'])) {
                $user->contact = json_encode([$data['contact']]);
            }
            elseif (is_string($data['contact']) && json_decode($data['contact']) !== null) {
                $user->contact = $data['contact'];
            } 
            else {
                $user->contact = json_encode([]);
            }
        }
        if (isset($data['adresse'])) {
            $user->adresse = $data['adresse'];
        }

        $user->save();

        return $user;
    }

}