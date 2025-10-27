<?php

namespace App\Services;

use App\Repositories\PasswordResetRepository;
use Illuminate\Support\Str;

class PasswordResetService
{
    protected $passwordResetRepository;
    public function __construct(PasswordResetRepository $passwordResetRepository)
    {
        $this->passwordResetRepository = $passwordResetRepository;
    }

    public function removeAllUserToken($userId) : void {
        $this->passwordResetRepository->update($userId);
    }

    public function getUserIdByToken($token) : int {
        return $this->passwordResetRepository->findByToken($token)['user_id'];
    }
    public function createPasswordResetToken($userId) : string {
        $token = bin2hex(random_bytes(50));
        $uid = Str::uuid()->toString();

        $data = [
            'user_id' => $userId,
            'uid' =>$uid,
            'token' => $token,
            'expires' => null
        ];
        $this->passwordResetRepository->create($data);
        return $uid;
    }

}
