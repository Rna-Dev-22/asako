<?php

namespace App\Http\Middleware;

use App\Models\ProjectUserRole;
use Closure;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Routing\Route;

/**
 * Protège toutes les routes api/v1/projects/... :
 * - l'utilisateur doit être connecté (JWT, guard api) ;
 * - si l'URL désigne un projet ({projectId}, {project} ou {id} juste après
 *   v1/projects), l'utilisateur doit en être membre.
 *
 * Appliqué à tout le groupe "api" (voir Http\Kernel) pour couvrir aussi les
 * routes ajoutées plus tard, et parce que beaucoup de contrôleurs qui étendent
 * ConnectedController redéfinissent leur constructeur sans appeler le parent,
 * ce qui leur fait perdre le middleware auth:api.
 */
class EnsureProjectAccess
{
    public const PROJECT_ACCESS_DENIED = 'PROJECT_ACCESS_DENIED';

    public function handle(Request $request, Closure $next)
    {
        if (! $request->is('api/v1/projects', 'api/v1/projects/*')) {
            return $next($request);
        }

        $user = auth('api')->user();
        if (! $user) {
            return response()->json(['message' => 'Unauthenticated.'], 401);
        }

        $projectId = $this->projectIdFromRoute($request);
        if ($projectId === null) {
            return $next($request);
        }

        // Même définition de « membre » que la liste des projets de l'utilisateur
        // (vue v_active_project_user_roles : rôle non supprimé).
        $isMember = ProjectUserRole::query()
            ->where('user_id', $user->getAuthIdentifier())
            ->where('project_id', $projectId)
            ->whereNull('deleted_at')
            ->exists();

        if (! $isMember) {
            // Le code permet au front de reconnaître ce refus (déconnexion + retour au login)
            return response()->json([
                'message' => 'Accès refusé à ce projet.',
                'code' => self::PROJECT_ACCESS_DENIED,
            ], 403);
        }

        return $next($request);
    }

    /**
     * Identifiant du projet désigné par l'URL, ou null si la route n'en désigne pas
     * (ex. GET v1/projects, v1/projects/types, v1/projects/catalogue/check/{name}).
     */
    private function projectIdFromRoute(Request $request): ?string
    {
        $route = $request->route();
        if (! $route instanceof Route) {
            return null;
        }

        $value = $route->parameter('projectId') ?? $route->parameter('project');

        // {id} désigne le projet seulement quand il suit directement v1/projects
        // (sinon c'est l'identifiant d'une autre ressource, ex. students/{id}).
        if ($value === null && str_starts_with($route->uri(), 'api/v1/projects/{id}')) {
            $value = $route->parameter('id');
        }

        if ($value instanceof Model) {
            $value = $value->getKey();
        }

        return $value === null ? null : (string) $value;
    }
}
