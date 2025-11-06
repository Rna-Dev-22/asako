<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Repositories\FacebookActivityRepository;
use Illuminate\Support\Facades\Log;
use Carbon\Carbon;

class FacebookActivityController extends Controller
{
    protected $facebookActivityRepository;

    public function __construct(FacebookActivityRepository $facebookActivityRepository)
    {
        $this->facebookActivityRepository = $facebookActivityRepository;
    }

    public function getByClient($projectId, $clientId)
    {
        try {
            $activities = $this->facebookActivityRepository->getByClient($clientId);

            if ($activities->isEmpty()) {
                return response()->json([]);
            }

            $result = $activities->map(function ($act) {
                $date = $act->created_at_fb
                    ? Carbon::parse($act->created_at_fb)->format('d/m/Y H:i')
                    : null;

                return [
                    'id' => $act->id,
                    'date' => $date,
                    'type' => $act->type,
                    'reaction_type' => $act->reaction_type,
                    'reaction_label' => $this->getReactionEmoji($act->reaction_type),
                    'comment' => $act->comment,
                    'post_id' => $act->post_id,
                    'post_url' => $act->post_id ? "https://facebook.com/{$act->post_id}" : null,
                    'facebook_user_id' => $act->facebook_user_id,
                ];
            });

            return response()->json($result, 200);

        } catch (\Throwable $e) {
            Log::error('Erreur getByClient facebook-activities: ' . $e->getMessage(), [
                'projectId' => $projectId,
                'clientId' => $clientId,
                'trace' => $e->getTraceAsString()
            ]);

            return response()->json([
                'error' => 'Erreur serveur lors de la récupération des activités Facebook',
                'details' => $e->getMessage()
            ], 500);
        }
    }

    private function getReactionEmoji($type)
    {
        return match (strtoupper((string) $type)) {
            'LIKE' => '👍 J’aime',
            'LOVE' => '❤️ J’adore',
            'HAHA' => '😆 Haha',
            'WOW'  => '😮 Waouh',
            'SAD'  => '😢 Triste',
            'ANGRY'=> '😡 Grr',
            default => $type ?? 'Réaction',
        };
    }
}
