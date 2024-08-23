<?php

namespace App\Repositories;

use App\Models\PasswordReset;
use App\Models\VActivePasswordReset;
use Carbon\Carbon;

class PasswordResetRepository
{
    protected $model;
    protected $vActivePasswordReset;

    public function __construct(PasswordReset $model, VActivePasswordReset $vActivePasswordReset)
    {
        $this->model = $model;
        $this->vActivePasswordReset = $vActivePasswordReset;
    }

    public function update(int $userId) : void {
        $passwordResets = $this->model
        ->where('user_id', $userId)
        ->where(function ($query) {
            $query->where('expires', '>', Carbon::now())
                ->orWhereNull('expires');
        })
        ->get();
        $passwordResets->each(function ($passwordReset) {
            $passwordReset->update(['expires' => Carbon::now()]);
        });
    }


    public function findByToken($token) : VActivePasswordReset {
        return $this->vActivePasswordReset->where(['token' => $token])->first();
    }

    public function create(array $data) : void {
        $this->model->create($data);
    }
}
