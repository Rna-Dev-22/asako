<?php

namespace App\Services;

use App\Models\PasswordReset;
use App\Repositories\PasswordResetRepository;
use Carbon\Carbon;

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

    public function createToken(array $data): void
    {
        $this->passwordResetRepository->create($data);
    }


    public function createPasswordResetToken($userId) : string {
        $token = bin2hex(random_bytes(50));
        $data = [
            'user_id' => $userId,
            'token' => $token,
            'expires' => null
        ];
        $this->passwordResetRepository->create($data);
        return $token;
    }

}
