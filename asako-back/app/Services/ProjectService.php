<?php

namespace App\Services;

use App\Http\Requests\CreateProjectRequest;
use App\Http\Requests\UpdateProjectRequest;
use App\Mail\MemberAddedMail;
use App\Models\CashMovementType;
use App\Models\Profil;
use App\Models\Project;
use App\Models\Role;
use App\Models\User;
use App\Models\VProjectsFlow;
use App\Models\VProjectsWithUserProfil;
use App\Repositories\CashMovementTypeRepository;
use App\Repositories\ProjectRepository;
use App\Repositories\ProjectUserProfilRepository;
use App\Repositories\RoleRepository;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class ProjectService
{
    protected $projectRepository;

    protected $projectUserRoleService;

    protected $userService;

    protected $projectUserProfilService;

    protected $passwordResetService;

    protected $roleRepository;

    protected $contactService;

    protected $projectUserProfilRepository;

    protected $cashMovementTypeRepository;

    public function __construct(
        ProjectRepository $projectRepository,
        ProjectUserRoleService $projectUserRoleService,
        UserService $userService,
        ProjectUserProfilService $projectUserProfilService,
        PasswordResetService $passwordResetService,
        RoleRepository $roleRepository,
        ContactService $contactService,
        ProjectUserProfilRepository $projectUserProfilRepository,
        CashMovementTypeRepository $cashMovementTypeRepository
    ) {
        $this->projectRepository = $projectRepository;
        $this->projectUserRoleService = $projectUserRoleService;
        $this->userService = $userService;
        $this->projectUserProfilService = $projectUserProfilService;
        $this->passwordResetService = $passwordResetService;
        $this->roleRepository = $roleRepository;
        $this->contactService = $contactService;
        $this->projectUserProfilRepository = $projectUserProfilRepository;
        $this->cashMovementTypeRepository = $cashMovementTypeRepository;
    }

    public function getUserProfilInProject(int $project, int $userId): ?VProjectsWithUserProfil
    {
        return $this->projectRepository->findUserProfilInProject($project, $userId);
    }

    /**
     * getProjectFlowById Récupère le total d'entré, de sortie, de chiffre d'affaire brute dans un projet
     *
     * @param  mixed  $projectId
     */
    public function getProjectFlowById(int $projectId): VProjectsFlow
    {
        return $this->projectRepository->findFlowById($projectId);
    }

    /**
     * getMembers Récupère tous les membres dans un projet
     *
     * @param  mixed  $projectId
     */
    public function getMembers(int $projectId): Collection
    {
        return $this->userService->getMembersByProject($projectId);
    }

    public function getMemberById(int $projectId, int $memberId): ?array
    {
        $project = $this->projectRepository->findById($projectId);
        if (! $project) {
            return null;
        }
        $member = $this->userService->getMemberByIdAndProject($memberId, $projectId);
        if (! $member) {
            return null;
        }
        $roleIds = $this->projectUserRoleService->getProjectUserRoles($memberId, $projectId);
        $pivotRecord = DB::table('project_user_roles')
            ->where('user_id', $memberId)
            ->where('project_id', $projectId)
            ->first();

        if ($pivotRecord) {
            $member->setAttribute('start_date', $pivotRecord->start_date);
        } else {
            $member->setAttribute('start_date', null);
        }
        $roleNames = $this->roleRepository->getRoleNameById($roleIds);
        $profilId = $this->projectUserProfilRepository->getProfilId($memberId, $projectId);
        $profilName = \App\Models\Profil::find($profilId)?->name ?? 'Profil inconnu';

        return [
            'id' => $member->id,
            'first_name' => $member->first_name,
            'last_name' => $member->last_name,
            'mail' => $member->mail,
            'contact' => $member->contact,
            'fcm_token' => $member->fcm_token,
            'start_date' => $member->start_date,
            'profil' => [
                'id' => $profilId,
                'name' => $profilName,
            ],
            'roles' => $roleNames,
            'project' => [
                'id' => $project->id,
                'name' => $project->name,
            ],
        ];
    }

    public function getFilteredAndPaginatedMember(
        int $projectId,
        array $filters,
        int $perPage = User::USER_PAGINATION
    ): LengthAwarePaginator {

        if (! isset($filters['name']) && isset($filters['search'])) {
            $filters['name'] = $filters['search'];
        }

        if (! isset($filters['profils']) && isset($filters['profil']) && $filters['profil'] !== '' && $filters['profil'] !== null) {
            $filters['profils'] = [(int) $filters['profil']];
        } elseif (isset($filters['profils'])) {
            $filters['profils'] = array_values(array_filter(array_map('intval', (array) $filters['profils'])));
        }

        if (! isset($filters['roles']) && isset($filters['role']) && $filters['role'] !== '' && $filters['role'] !== null) {
            $filters['roles'] = [(int) $filters['role']];
        } elseif (isset($filters['roles'])) {
            $filters['roles'] = array_values(array_filter(array_map('intval', (array) $filters['roles'])));
        }

        if (isset($filters['per_page']) && is_numeric($filters['per_page']) && (int) $filters['per_page'] > 0) {
            $perPage = (int) $filters['per_page'];
        } else {

            $filters['per_page'] = $perPage;
        }

        return $this->userService->getFilteredAndPaginatedMembersByProject($projectId, $filters, $perPage);
    }

    /**
     * addMember Ajoute un membre au projet
     * public function addMember(array $member, int $projectId, bool $sendEmail = true) : void
     */
    public function addMember(array $member, int $projectId, bool $sendEmail = true): void
    {
        try {
            DB::transaction(function () use ($member, $projectId, $sendEmail) {
                $newMember = $this->userService->registerFromAddingMemberToProject($member, $projectId);
                $this->projectUserProfilService->attributeProfil($newMember->id, $projectId, $member['profil_id']);
                $profileExists = $this->projectUserProfilRepository->checkExistProjectUserProfil($projectId, $newMember->id);
                if (! $profileExists) {
                    throw new \Exception('Profile not persisted in database');
                }
                $this->projectUserRoleService->updateProjectUserRoles($member['roles'], $newMember->id, $projectId);
                $sender = auth()->user();
                $project = $this->projectRepository->findById($projectId);
                $uid = $this->passwordResetService->createPasswordResetToken($newMember->id);
                $roles = $this->roleRepository->getRoleNameById($member['roles']);
                $contact = $this->contactService->getContact($member['contact']);
                $profilName = Profil::find($member['profil_id'])?->name ?? 'Poste inconnu';
                $frontendUrl = rtrim(env('APP_FRONTEND_URL'), '/');
                $resetLink = "{$frontendUrl}/DefinePassword?uid={$uid}";

                if ($sendEmail) {
                    Mail::to($newMember->mail)->send(
                        new MemberAddedMail($sender, $newMember, $project, $uid, $roles, $contact, $profilName, $resetLink)
                    );
                }
            });
        } catch (\Exception $e) {
            throw $e;
        }
    }

    public function resendMemberEmail(int $memberId, int $projectId): void
    {
        try {
            $member = User::findOrFail($memberId);
            $project = Project::findOrFail($projectId);

            if (! $project->users()->where('user_id', $memberId)->exists()) {
                throw new \Exception("Le membre n'appartient pas à ce projet.");
            }

            $sender = auth()->user();
            $uid = $this->passwordResetService->createPasswordResetToken($member->id);

            $roles = $this->roleRepository->getRoleNameById(
                $member->roles()->pluck('role_id')->toArray()
            );
            $contact = $this->contactService->getContact($member->contact_id ? [$member->contact_id] : []);
            // Le profil dépend du projet (project_user_profils) : users n'a pas de colonne profil_id
            $profilId = $this->projectUserProfilRepository->getProfilId($member->id, $projectId);
            $profilName = ($profilId ? Profil::find($profilId)?->name : null) ?? 'Poste inconnu';
            $frontendUrl = rtrim(env('APP_FRONTEND_URL'), '/');
            $resetLink = "{$frontendUrl}/DefinePassword?uid={$uid}";

            Mail::to($member->mail)
                ->send(new MemberAddedMail($sender, $member, $project, $uid, $roles, $contact, $profilName, $resetLink));
        } catch (\Throwable $e) {
            Log::error('ResendMemberEmail error: '.$e->getMessage(), [
                'trace' => $e->getTraceAsString(),
            ]);
            throw $e;
        }
    }

    /**
     * removeMember Enleve un membre du projet
     */
    public function removeMember(int $memberId, int $projectId): void
    {
        DB::transaction(function () use ($memberId, $projectId) {
            $this->projectUserProfilService->removeProfil($memberId, $projectId);
            $this->projectUserRoleService->removeMemberFromProject($memberId, $projectId);
        });
    }

    /**
     * updateMember Met à jour un membre du projet
     */
    public function updateMember(array $member, int $projectId, int $memberId): void
    {
        DB::transaction(function () use ($member, $projectId, $memberId) {
            $this->userService->updateMember($member, $projectId, $memberId);

            $this->projectUserProfilService->changeProfil($memberId, $projectId, $member['profil_id']);
            $this->projectUserRoleService->updateProjectUserRoles($member['roles'], $memberId, $projectId);

            if (isset($member['profil_id'])) {
                $this->projectUserProfilService->changeProfil($memberId, $projectId, $member['profil_id']);
            }

            $start_date = $member['start_date'] ?? null;
            $this->projectUserRoleService->updateProjectUserRoles(
                $member['roles'],
                $memberId,
                $projectId,
                $start_date
            );

            if (isset($member['status'])) {
                $this->projectUserRoleService->updateStatus($memberId, $projectId, $member['status']);
            }
        });
    }

    /**
     * Crée un nouveau projet
     */
    public function createProject(CreateProjectRequest $request): Project
    {
        $data = $request->validated();

        return DB::transaction(function () use ($data) {
            try {
                $creator = auth()->user();
                $data['client_id'] = $creator->id;
                $project = $this->projectRepository->create($data);

                $member = [
                    'mail' => $creator->mail,
                    'profil_id' => Profil::PROFIL_ADMIN_ID,
                    'roles' => [Role::PROJECT_ADMIN_ROLE],
                    'contact' => [],
                ];
                $this->addMember($member, $project->id);

                $this->createDefaultCashMovementTypes($project->id);

                return $project;
            } catch (\Exception $e) {
                throw $e;
            }
        });
    }

    protected function createDefaultCashMovementTypes(int $projectId): void
    {
        $this->cashMovementTypeRepository->create([
            'name' => 'Entrée',
            'movement' => CashMovementType::MOVEMENT_ENTREE,
            'project_id' => $projectId,
        ]);

        $this->cashMovementTypeRepository->create([
            'name' => 'Sortie',
            'movement' => CashMovementType::MOVEMENT_SORTIE,
            'project_id' => $projectId,
        ]);
    }

    /**
     * Récupère tous les projets du client connecté
     */
    public function getClientConnectedProject(): array
    {
        $projects = $this->projectRepository->findLabelledByClient(auth()->user()->id);

        $formatted = $projects->map(function ($project) {
            return [
                'id' => $project->id,
                'name' => $project->project_name,
                'project_type' => $project->name,
                'description' => $project->description,
                'profil_id' => $project->profil_id,
                'profil' => $project->profil,
                'user_id' => $project->user_id,
            ];
        });

        return [
            'projects' => $formatted,
            'nb_project' => count($formatted),
        ];
    }

    /**
     * Met à jour le projet
     */
    public function updateProject(UpdateProjectRequest $request, $id)
    {
        $data = $request->validated();
        $project = $this->projectRepository->update($data, $id);
        if (! $project) {
            return response()->json([
                'error' => 'Project not found or could not be updated.',
            ], 404);
        }

        return response()->json([
            'id' => $project->id,
            'name' => $project->name,
            'description' => $project->description,
            'project_type_id' => $project->project_type_id,
            'project_type' => $project->type ? $project->type->name : null,
        ]);
    }

    /**
     * Supprime le projet
     */
    public function deleteProject($id): void
    {
        $this->projectRepository->delete($id);
    }

    public function updateRemunerationType(int $projectId, int $remunerationTypeId): void
    {
        $project = $this->projectRepository->findProjectModelById($projectId);
        $project->remuneration_type_id = $remunerationTypeId;
        $project->save();
    }

    public function getRemunerationType(int $projectId): ?int
    {
        $project = $this->projectRepository->findProjectModelById($projectId);

        return $project->remuneration_type_id;
    }

    public function getRemunerationFixe($projectId, $userId): ?float
    {
        $remuneration = $this->projectRepository->findRemunerationFixeByUserAndProject($projectId, $userId);

        return $remuneration ? $remuneration->salaire : null;
    }

    public function getUserPermissionsInProject(int $projectId, int $userId): ?array
    {
        return $this->userRepository->findUserPermissionsInProject($userId, $projectId);
    }

    public function getUserRolesInProject(int $projectId, int $userId): array
    {
        return $this->projectRepository->findUserRoleIdsInProject($projectId, $userId);
    }
}
