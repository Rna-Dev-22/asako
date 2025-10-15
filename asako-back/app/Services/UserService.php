<?php

namespace App\Services;

use App\Mail\RegisterMail;
use App\Mail\MemberUpdated;
use App\Models\Client;
use App\Models\User;
use App\Models\Project;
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

    /**
     * Met à jour un membre et envoie un email si demandé
     * 
     * @param array $data Nouvelles données
     * @param int $userId ID de l'utilisateur
     * @param int $projectId ID du projet
     * @return void
     */
    public function updateMember(array $data, int $userId, int $projectId): void 
    {
        // Récupérer l'utilisateur AVANT modification pour comparer
        $userBefore = $this->userRepository->findById($userId);
        
        if (!$userBefore) {
            throw new \Exception("Utilisateur non trouvé");
        }

        // Extraire le flag send_email
        $sendEmail = $data['send_email'] ?? false;
        unset($data['send_email']);

        // Détecter les changements
        $changes = $this->detectChanges($userBefore, $data, $projectId);

        // Mettre à jour l'utilisateur
        $this->userRepository->update($data, $userId, $projectId);

        // Envoyer l'email si demandé et s'il y a des changements
        if ($sendEmail && !empty($changes) && $userBefore->mail) {
            $this->sendUpdateNotification($userBefore, $changes, $projectId);
        }
    }

    /**
     * Détecte les changements entre les anciennes et nouvelles données
     * 
     * @param User $userBefore Utilisateur avant modification
     * @param array $newData Nouvelles données
     * @param int $projectId ID du projet
     * @return array Liste des changements formatés pour l'email
     */
    protected function detectChanges(User $userBefore, array $newData, int $projectId): array
    {
        $changes = [];

        // Prénom
        if (isset($newData['first_name']) && $newData['first_name'] !== $userBefore->first_name) {
            $changes[] = [
                'label' => 'Prénom',
                'old' => $userBefore->first_name ?? '-',
                'new' => $newData['first_name']
            ];
        }

        // Nom
        if (isset($newData['last_name']) && $newData['last_name'] !== $userBefore->last_name) {
            $changes[] = [
                'label' => 'Nom',
                'old' => $userBefore->last_name ?? '-',
                'new' => $newData['last_name']
            ];
        }

        // Email
        if (isset($newData['mail']) && $newData['mail'] !== $userBefore->mail) {
            $changes[] = [
                'label' => 'Adresse électronique',
                'old' => $userBefore->mail ?? '-',
                'new' => $newData['mail']
            ];
        }

        // Téléphone
        if (isset($newData['contact']['phone'])) {
            $oldPhone = $userBefore->contact->phone ?? null;
            $newPhone = $newData['contact']['phone'];
            if ($oldPhone !== $newPhone) {
                $changes[] = [
                    'label' => 'Téléphone',
                    'old' => $oldPhone ?? '-',
                    'new' => $newPhone 
                ];
            }
        }

        // Facebook username
        if (isset($newData['contact']['facebook_username'])) {
            $oldFbUser = $userBefore->contact->facebook_username ?? null;
            $newFbUser = $newData['contact']['facebook_username'];
            if ($oldFbUser !== $newFbUser) {
                $changes[] = [
                    'label' => 'Nom d\'utilisateur Facebook',
                    'old' => $oldFbUser ?? '-',
                    'new' => $newFbUser
                ];
            }
        }

        // Facebook link
        if (isset($newData['contact']['facebook_link'])) {
            $oldFbLink = $userBefore->contact->facebook_link ?? null;
            $newFbLink = $newData['contact']['facebook_link'];
            if ($oldFbLink !== $newFbLink) {
                $changes[] = [
                    'label' => 'Lien du compte Facebook',
                    'old' => $oldFbLink ?? '-',
                    'new' => $newFbLink 
                ];
            }
        }

        // Rôles
        if (isset($newData['roles'])) {
            $oldRoleIds = $userBefore->roles->pluck('id')->toArray();
            $newRoleIds = $newData['roles'];
            
            sort($oldRoleIds);
            sort($newRoleIds);
            
            if ($oldRoleIds !== $newRoleIds) {
                $oldRoleNames = $userBefore->roles->pluck('name')->join(', ');
                $newRoleNames = \App\Models\Role::whereIn('id', $newRoleIds)->pluck('name')->join(', ');
                
                $changes[] = [
                    'label' => 'Poste(s)',
                    'old' => $oldRoleNames ?: '-',
                    'new' => $newRoleNames ?: '-'
                ];
            }
        }

        // Profil
        if (isset($newData['profil_id'])) {
            $oldProfilId = $userBefore->profil_id;
            $newProfilId = $newData['profil_id'];
            
            if ($oldProfilId != $newProfilId) {
                $oldProfilName = $oldProfilId ? \App\Models\Profil::find($oldProfilId)?->name : '-';
                $newProfilName = $newProfilId ? \App\Models\Profil::find($newProfilId)?->name : '-';
                
                $changes[] = [
                    'label' => 'Profil',
                    'old' => $oldProfilName ?? '-',
                    'new' => $newProfilName
                ];
            }
        }

        // Statut (Actif/Inactif)
        if (isset($newData['status'])) {
            $oldStatus = $userBefore->status ?? 1;
            $newStatus = $newData['status'];
            
            if ($oldStatus != $newStatus) {
                $changes[] = [
                    'label' => 'Statut',
                    'old' => $oldStatus ? 'Actif' : 'Inactif',
                    'new' => $newStatus ? 'Actif' : 'Inactif'
                ];
            }
        }

        return $changes;
    }

    /**
     * Envoie l'email de notification de modification
     * 
     * @param User $user Utilisateur modifié
     * @param array $changes Liste des changements
     * @param int $projectId ID du projet
     * @return void
     */
    protected function sendUpdateNotification(User $user, array $changes, int $projectId): void
    {
        try {
            $project = Project::find($projectId);
            $projectName = $project ? $project->name : null;
            
            Mail::to($user->mail)->send(new MemberUpdated($user, $changes, $projectName));
        } catch (\Exception $e) {
            // Log l'erreur mais ne bloque pas le processus de mise à jour
            \Log::error("Erreur lors de l'envoi de l'email de modification : " . $e->getMessage());
        }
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
