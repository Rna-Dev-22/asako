<?php

namespace App\Http\Middleware;

use App\Models\ProjectUserRole;
use App\Models\Training;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Routing\Route;

/**
 * Routes v1/trainings : elles ne sont pas sous v1/projects, donc EnsureProjectAccess ne
 * s'applique pas. À utiliser après auth:api. L'utilisateur doit être membre :
 * - du projet de la formation visée par l'URL ({id} ou {trainingId}) ;
 * - du projet demandé (paramètre ou champ project_id, ou en-tête X-Project-Id).
 * Les types de formation (v1/trainings/types) sont communs à tous les projets.
 *
 * Le 403 n'a pas le code PROJECT_ACCESS_DENIED : ce n'est pas une perte d'accès au projet
 * courant, le web et le mobile ne doivent pas déconnecter l'utilisateur.
 */
class EnsureTrainingAccess
{
    public function handle(Request $request, Closure $next)
    {
        $userId = (int) auth('api')->id();

        foreach ($this->projectIds($request) as $projectId) {
            if (! ProjectUserRole::isMember($userId, $projectId)) {
                return response()->json(['message' => 'Accès refusé à cette formation.'], 403);
            }
        }

        return $next($request);
    }

    /**
     * @return int[]
     */
    private function projectIds(Request $request): array
    {
        $ids = [];

        $requested = $request->input('project_id') ?? $request->header('X-Project-Id');
        if (is_numeric($requested)) {
            $ids[] = (int) $requested;
        }

        $trainingId = $this->trainingIdFromRoute($request);
        if ($trainingId !== null) {
            // Formation inexistante : le contrôleur renverra lui-même un 404.
            // Anciennes formations sans projet (project_id nullable) : seule la connexion est exigée.
            $trainingProjectId = Training::query()->whereKey($trainingId)->value('project_id');
            if ($trainingProjectId !== null) {
                $ids[] = (int) $trainingProjectId;
            }
        }

        return array_unique($ids);
    }

    private function trainingIdFromRoute(Request $request): ?int
    {
        $route = $request->route();
        if (! $route instanceof Route || str_starts_with($route->uri(), 'api/v1/trainings/types')) {
            return null;
        }

        $value = $route->parameter('trainingId') ?? $route->parameter('id');

        return is_numeric($value) ? (int) $value : null;
    }
}
