<?php

namespace App\Services;

use App\Mail\RegisterMail;
use App\Models\Client;
use App\Models\PasswordReset;
use App\Models\User;
use App\Repositories\UserRepository;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use App\Models\RemunerationFixe;

class UserService
{
    protected $userRepository;
    protected $passwordResetService;

    public function __construct(UserRepository $userRepository, PasswordResetService $passwordResetService) 
    {
        $this->userRepository = $userRepository;
        $this->passwordResetService = $passwordResetService;
    }


    public function getUserInProjectButNotInCardByName(string $name, int $cardId) : Collection {
        return $this->userRepository->findUserInProjectButNotInCardByName($name, $cardId);
    }

    public function getUserInCardByName(string $name, int $cardId) : Collection {
        return $this->userRepository->findUserInCardByName($name, $cardId);
    }

    public function getUserInCard(int $cardId) : Collection {
        return $this->userRepository->findUserInCard($cardId);
    }

    public function resetPassword(string $token, string $password) : string {
        $user = DB::transaction(function() use ($token, $password) {
            $userId = $this->passwordResetService->getUserIdByToken($token);
            $this->userRepository->update(['password' => Hash::make($password)], $userId);
            $this->passwordResetService->removeAllUserToken($userId);
            return $this->userRepository->findById($userId);
        });
        $credentials = [
            'mail' => $user->mail,
            'password' => $password
        ];
        return auth()->attempt($credentials);
    }

    public function sendIniatePassword(int $userId) : string {
        $token = bin2hex(random_bytes($userId));
        $expires = date("U") + 1800;
        return $token;
    }
    
    /**
     * getUserProfilInProject Récupère l'utilisateur avec son profil dans un projet
     *
     * @param  mixed $userId
     * @param  mixed $projectId
     * @return void
     */
    public function getUserProfilInProject(int $userId, int $projectId)
    {
        return $this->userRepository->findUsersWithProfilInProjectById($userId, $projectId);
    }

    public function getClientById($id)
    {
        return Client::find($id);
    }

    /**
     * Enregistre le nouveau client dans la base de donnée.
     *
     * @params array $data les informations du nouveau client.
     * @returns bool Retourne True si le client a bien été enregistré
     */
    public function register(array $data) : User {
        $user = $this->userRepository->create($data);
        Mail::to($data['mail'])->send(new RegisterMail());
        return $user;
    }

    public function registerFromAddingMemberToProject(array $member, int $projectId) : User {
        try {
     
            $user = $this->userRepository->create($member);

            if (isset($member['salaire'])) {
                RemunerationFixe::create([
                    'user_id'       => $user->id,
                    'project_id'    => $projectId,
                    'year'          => now()->year,
                    'month'         => now()->month,
                    'salaire'       => $member['salaire'],
                    'prime'         => 0,
                    'penalite'      => 0,
                    'salaire_total' => $member['salaire'],
                    'status'        => false,
                ]);
            }

            return $user;
        } catch (\App\Exceptions\UserExistException $e) {
            $user = $this->userRepository->findByMail($member['mail']);        
            return $user;
        }
    }

    public function getMembersByProject(int $projectId) : Collection {
        return $this->userRepository->findByProject($projectId);
    }

    public function getFilteredAndPaginatedMembersByProject(int $projectId, array $filters, int $perPage = User::USER_PAGINATION) : LengthAwarePaginator {
        return $this->userRepository->findFilteredAndPaginatedByProject($projectId, $filters, $perPage);
    }

    public function updateMember(array $data, int $userId) : void {
        $this->userRepository->update($data, $userId);
    }

}
