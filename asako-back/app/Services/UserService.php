<?php

namespace App\Services;

use App\Mail\RegisterMail;
use App\Mail\MemberUpdated;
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
use App\Models\Project;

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
            // Si l'utilisateur existe déjà : récupérer l'existant + upsert salaire éventuel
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
        // Récupérer l'utilisateur AVANT modification avec ses relations
        $userBefore = $this->userRepository->findByIdWithProjectRelations($userId, $projectId);
        
        if (!$userBefore) {
            throw new \Exception("Utilisateur non trouvé");
        }

        // Récupérer le profil et le statut actuels dans ce projet
        $currentProfilId = $this->userRepository->getCurrentProfilIdInProject($userId, $projectId);
        $currentStatus = $this->userRepository->getCurrentStatusInProject($userId, $projectId);

        // Extraire le flag send_email
        $sendEmail = $data['send_email'] ?? false;
        unset($data['send_email']);

        // Détecter les changements
        $changes = $this->detectChanges($userBefore, $data, $projectId, $currentProfilId, $currentStatus);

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
     * @param int|null $currentProfilId Profil actuel dans le projet
     * @param int|null $currentStatus Statut actuel dans le projet
     * @return array Liste des changements formatés pour l'email
     */
    protected function detectChanges(User $userBefore, array $newData, int $projectId, ?int $currentProfilId, ?int $currentStatus): array
    {
        $changes = [];
        
        // DEBUG
        \Log::info('=== DETECT CHANGES DEBUG ===');
        \Log::info('Current Profil ID:', ['value' => $currentProfilId]);
        \Log::info('Current Status:', ['value' => $currentStatus]);
        \Log::info('New Data:', $newData);

        // Prénom
        if (array_key_exists('first_name', $newData)) {
            $oldFirstName = trim($userBefore->first_name ?? '');
            $newFirstName = trim($newData['first_name'] ?? '');
            
            if ($oldFirstName !== $newFirstName) {
                $changes[] = [
                    'label' => 'Prénom',
                    'old' => $oldFirstName ?: '-',
                    'new' => $newFirstName ?: '-'
                ];
            }
        }

        // Nom
        if (array_key_exists('last_name', $newData)) {
            $oldLastName = trim($userBefore->last_name ?? '');
            $newLastName = trim($newData['last_name'] ?? '');
            
            if ($oldLastName !== $newLastName) {
                $changes[] = [
                    'label' => 'Nom',
                    'old' => $oldLastName ?: '-',
                    'new' => $newLastName ?: '-'
                ];
            }
        }

        // Email
        if (array_key_exists('mail', $newData)) {
            $oldMail = trim($userBefore->mail ?? '');
            $newMail = trim($newData['mail'] ?? '');
            
            if ($oldMail !== $newMail) {
                $changes[] = [
                    'label' => 'Adresse électronique',
                    'old' => $oldMail ?: '-',
                    'new' => $newMail ?: '-'
                ];
            }
        }

        // Contact
        if (isset($newData['contact']) && is_array($newData['contact'])) {
            $oldContact = is_array($userBefore->contact) 
                ? (object)$userBefore->contact 
                : $userBefore->contact;
            
            // Téléphone
            if (array_key_exists('phone', $newData['contact'])) {
                $oldPhone = trim($oldContact->phone ?? '');
                $newPhone = trim($newData['contact']['phone'] ?? '');
                
                if ($oldPhone !== $newPhone) {
                    $changes[] = [
                        'label' => 'Téléphone',
                        'old' => $oldPhone ?: '-',
                        'new' => $newPhone ?: '-'
                    ];
                }
            }
            
            // Facebook username
            if (array_key_exists('facebook_username', $newData['contact'])) {
                $oldFbUser = trim($oldContact->facebook_username ?? '');
                $newFbUser = trim($newData['contact']['facebook_username'] ?? '');
                
                if ($oldFbUser !== $newFbUser) {
                    $changes[] = [
                        'label' => 'Nom d\'utilisateur Facebook',
                        'old' => $oldFbUser ?: '-',
                        'new' => $newFbUser ?: '-'
                    ];
                }
            }
            
            // Facebook link
            if (array_key_exists('facebook_link', $newData['contact'])) {
                $oldFbLink = trim($oldContact->facebook_link ?? '');
                $newFbLink = trim($newData['contact']['facebook_link'] ?? '');
                
                if ($oldFbLink !== $newFbLink) {
                    $changes[] = [
                        'label' => 'Lien du compte Facebook',
                        'old' => $oldFbLink ?: '-',
                        'new' => $newFbLink ?: '-'
                    ];
                }
            }
        }

        // Rôles
        if (array_key_exists('roles', $newData)) {
            $oldRoleIds = $userBefore->roles->pluck('id')->toArray();
            $newRoleIds = is_array($newData['roles']) ? $newData['roles'] : [];
            
            sort($oldRoleIds);
            sort($newRoleIds);
            
            \Log::info('Roles comparaison:', ['old' => $oldRoleIds, 'new' => $newRoleIds]);
            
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

        // Profil - Utiliser le profil actuel du projet
        if (array_key_exists('profil_id', $newData)) {
            $oldProfilId = $currentProfilId ? (int)$currentProfilId : null;
            $newProfilId = $newData['profil_id'] ? (int)$newData['profil_id'] : null;
            
            \Log::info('Profil comparaison:', ['old' => $oldProfilId, 'new' => $newProfilId]);
            
            if ($oldProfilId !== $newProfilId) {
                $oldProfilName = $oldProfilId ? (\App\Models\Profil::find($oldProfilId)?->name ?? '-') : '-';
                $newProfilName = $newProfilId ? (\App\Models\Profil::find($newProfilId)?->name ?? '-') : '-';
                
                $changes[] = [
                    'label' => 'Profil',
                    'old' => $oldProfilName,
                    'new' => $newProfilName
                ];
            }
        }

        // Statut - Utiliser le statut actuel du projet
        if (array_key_exists('status', $newData)) {
            $oldStatus = $currentStatus !== null ? (int)$currentStatus : 1;
            $newStatus = (int)$newData['status'];
            
            \Log::info('Status comparaison:', ['old' => $oldStatus, 'new' => $newStatus]);
            
            if ($oldStatus !== $newStatus) {
                $changes[] = [
                    'label' => 'Statut',
                    'old' => $oldStatus === 1 ? 'Actif' : 'Inactif',
                    'new' => $newStatus === 1 ? 'Actif' : 'Inactif'
                ];
            }
        }

        \Log::info('Changes detected:', $changes);
        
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