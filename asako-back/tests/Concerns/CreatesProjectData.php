<?php

namespace Tests\Concerns;

use App\Models\CashMovementType;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Tymon\JWTAuth\Facades\JWTAuth;

/**
 * Données de test communes : utilisateurs, projets, membres, caisse.
 * À utiliser avec DatabaseTransactions (rollback après chaque test).
 */
trait CreatesProjectData
{
    protected function createUser(array $attributes = []): User
    {
        return User::factory()->create($attributes);
    }

    /**
     * Crée un projet dont $owner est membre.
     */
    protected function createProject(User $owner, array $attributes = []): int
    {
        $projectTypeId = DB::table('project_types')->insertGetId(['name' => 'BOUTIQUE']);

        $projectId = DB::table('projects')->insertGetId(array_merge([
            'client_id' => $owner->id,
            'name' => 'Projet de test',
            'description' => 'Projet de test',
            'project_type_id' => $projectTypeId,
            'adress' => 'Antananarivo',
            'phone_number' => '0340000000',
            'email' => 'projet@ex.test',
        ], $attributes));

        $this->addMember($owner, $projectId);

        return $projectId;
    }

    protected function addMember(User $user, int $projectId, $deletedAt = null): void
    {
        $roleId = DB::table('roles')->insertGetId(['name' => 'Membre']);

        DB::table('project_user_roles')->insert([
            'user_id' => $user->id,
            'project_id' => $projectId,
            'role_id' => $roleId,
            'deleted_at' => $deletedAt,
        ]);
    }

    protected function createCashRegister(int $projectId, User $creator): int
    {
        return DB::table('cash_registers')->insertGetId([
            'name' => 'Caisse principale',
            'project_id' => $projectId,
            'created_by' => $creator->id,
        ]);
    }

    /**
     * Type de mouvement : entrée (vente) par défaut, sortie si $entree = false.
     */
    protected function createCashMovementType(int $projectId, bool $entree = true): int
    {
        return DB::table('cash_movement_types')->insertGetId([
            'name' => $entree ? 'Vente' : 'Achat',
            'movement' => $entree ? CashMovementType::MOVEMENT_ENTREE : CashMovementType::MOVEMENT_SORTIE,
            'project_id' => $projectId,
        ]);
    }

    protected function createCashMovement(int $projectId, User $member, int $registerId, int $typeId, array $attributes = []): int
    {
        return DB::table('cash_movements')->insertGetId(array_merge([
            'member_id' => $member->id,
            'cash_register_id' => $registerId,
            'cash_movement_type_id' => $typeId,
            'product' => 'Produit',
            'quantity' => 1,
            'unit_price' => 1000,
            'discount_amount' => 0,
            'discount_percentage' => 0,
            'total_inflow' => 1000,
            'total_outflow' => 0,
            'project_id' => $projectId,
            'movement_date' => now()->toDateString(),
        ], $attributes));
    }

    /**
     * Envoie les requêtes suivantes avec le token JWT de $user.
     */
    protected function actingAsJwt(User $user): self
    {
        return $this->withHeader('Authorization', 'Bearer '.JWTAuth::fromUser($user));
    }
}
