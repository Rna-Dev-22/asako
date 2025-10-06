<?php

namespace App\Services;

use App\Mail\RegisterMail;
use App\Models\Client;
use App\Models\User;
use App\Repositories\UserRepository;
use App\Repositories\TrainingRepository;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use App\Models\SalaireFixe;

class UserService
{
    protected $userRepository;
    protected $passwordResetService;
    protected $trainingRepository;

    public function __construct(UserRepository $userRepository, PasswordResetService $passwordResetService, TrainingRepository $trainingRepository)
    {
        $this->userRepository = $userRepository;
        $this->passwordResetService = $passwordResetService;
        $this->trainingRepository = $trainingRepository;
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
            
            if (isset($member['salaire']) && $member['salaire'] !== null && $member['salaire'] !== '') {
                $this->upsertSalaireFixe($user->id, $projectId, $member['salaire']);
            }

            return $user;

        } catch (\App\Exceptions\UserExistException $e) {
            // Si l’utilisateur existe déjà : récupérer l’existant + upsert salaire éventuel
            $user = $this->userRepository->findByMail($member['mail']);

            if ($user && isset($member['salaire']) && $member['salaire'] !== null && $member['salaire'] !== '') {
                $this->upsertSalaireFixe($user->id, $projectId, $member['salaire']);
            }

            return $user;
        }
    }

    /**
     * Upsert dans `salaire_fixes` (clé unique user_id + project_id).
     */
    protected function upsertSalaireFixe(int $userId, int $projectId, $salaire) : void
    {
        $amount = is_numeric($salaire) ? (float)$salaire : null;
        if ($amount === null) {
            return;
        }

        SalaireFixe::updateOrCreate(
            ['user_id' => $userId, 'project_id' => $projectId],
            ['salaire' => $amount]
        );
    }

  
    public function getMembersByProject(int $projectId) : Collection {
        // Liste non paginée (période par défaut côté repo : année/mois courants)
        return $this->userRepository->findByProject($projectId);
    }

    public function getMemberByIdAndProject(int $userId, int $projectId) : ?User 
    {
        $user = $this->userRepository->findById($userId);
        if(!$user){
            return null;
        }

        $belongsToProject = $this->userRepository->isUserInProject($userId, $projectId);
        return $belongsToProject ? $user : null;
    }
    
    public function getFilteredAndPaginatedMembersByProject(
        int $projectId,
        array $filters,
        int $perPage = User::USER_PAGINATION
    ) : LengthAwarePaginator {
        if (!isset($filters['per_page'])) {
            $filters['per_page'] = $perPage;
        }
        
        if (!isset($filters['year']) || $filters['year'] === '' || $filters['year'] === null) {
            $filters['year'] = (int) now()->year;
        }
        if (!isset($filters['month']) || $filters['month'] === '' || $filters['month'] === null) {
            $filters['month'] = (int) now()->month;
        }

        return $this->userRepository->findFilteredAndPaginatedByProject($projectId, $filters, $perPage);
    }

    public function updateMember(array $data, int $userId, int $projectId) : void {
        $this->userRepository->update($data, $userId, $projectId);
    }

    public function softSyncTrainerTrainings(int $projectId, int $userId, array $trainingIds): void
    {
        $this->trainingRepository->softSyncTrainingsForTrainer($projectId, $userId, $trainingIds);
    }

    public function getTrainersInProject(int $projectId, ?string $name = null): Collection
    {
        return $this->userRepository->findTrainersInProject($projectId, $name);
    }

    public function getTrainersInTraining(int $trainingId): Collection
    {
        return $this->userRepository->findTrainersInTraining($trainingId);
    }

    public function getTrainersInProjectNotInTraining(int $projectId, int $trainingId, ?string $name = null): Collection
    {
        return $this->userRepository->findTrainersInProjectNotInTraining($projectId, $trainingId, $name);
    }

    public function updateMemberAndSyncTrainings(int $projectId, int $userId, array $data) : void 
    {
        $trainingIds = $data['training_ids'] ?? null;
        unset($data['training_ids']);

        if (!empty($data)) {
            $this->userRepository->update($data, $userId);
        }

        if (is_array($trainingIds)) {
            $this->userRepository->softSyncTrainingsForTrainer($userId, $trainingIds);
        }
    }
}
