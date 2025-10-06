<?php
namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\User;

use App\Http\Requests\FilterMemberRequest;
use App\Http\Requests\MemberRequest;
use App\Services\MemberService;
use Exception;
use Illuminate\Http\JsonResponse;

class TeamController extends ConnectedController
{
    
    protected $memberService;

    /**
     * Recherche de membres par nom, prénom ou téléphone
     */
    public function search(Request $request)
    {
        $query = $request->input('q');
        if (!$query) {
            return response()->json([], 200);
        }
        $users = User::where('first_name', 'like', "%$query%")
            ->orWhere('last_name', 'like', "%$query%")
            ->orWhere('contact', 'like', "%$query%")
            ->get();
        return response()->json($users);
    }

    public function __construct(MemberService $memberService) {
        parent::__construct();
        $this->memberService = $memberService;
    }
        
    /**
     * deleteMember Enleve un membre du projet
     *
     * @param  mixed $projectId
     * @param  mixed $memberId
     * @return JsonResponse
     */
    public function removeMember(int $projectId,int $memberId) : JsonResponse {
        try {
            $this->memberService->removeMember($memberId);
            return response()->json($memberId);
        } catch (\Exception $e) {
            return response()->json(['message' => $e->getMessage(), 500]);
        }
    }

    /**
     * updateMember API pour mettre à jour les informations d'un membre
     *
     * @param  mixed $request
     * @param  mixed $memberId l'identifant du membre
     * @return JsonResponse
     */
    public function updateMember(MemberRequest $request, $projectId, $memberId) : JsonResponse {
        $data = $request->validated();
        try {
            $this->memberService->updateMember($data, $memberId);
            return response()->json();
        } catch (\Exception $e) {
            return response()->json(['message' => $e->getMessage(), 500]);
        }
    }

    /**
     * getMembersByProject Récupère les membres d'un projet.
     *
     * @param  mixed $projectId l'identifiant du projet
     * @return JsonResponse
     */
    public function getMembersByProject($projectId) : JsonResponse {
        try {
            $data = $this->memberService->getMembersByProject($projectId);
            return response()->json($data);
        } catch (Exception $e) {
            return $this->responseWithErrorAndDefaultMessage($e);
        }
    }
    
    public function getPaginatedMembersByProject($projectId) : JsonResponse {
        try {
            $data = $this->memberService->getPaginatedMembersByProject($projectId);
            return response()->json($data);
        } catch (Exception $e) {
            return $this->responseWithErrorAndDefaultMessage($e);
        }
    }

    public function getFilteredAndPaginatedMembersByProject($projectId, FilterMemberRequest $request) : JsonResponse {
        try {
            $filters = $request->validated();
            $data = $this->memberService->getFilteredAndPaginatedMembersByProject($projectId, $filters);
            return response()->json($data);
        } catch (Exception $e) {
            return $this->responseWithErrorAndDefaultMessage($e);
        }
    }

    /**
     * addMemberToProject Ajoute un nouveau membre au projet
     *
     * @param  mixed $request
     * @param  mixed $projectId
     * @return JsonResponse
     */
    public function addMemberToProject(MemberRequest $request, int $projectId) : JsonResponse {
        $data = $request->validated();
        try {
            $result = $this->memberService->addMemberToProject($data, $projectId);
            return response()->json($result);
        } catch (\Exception $e) {
            return $this->responseWithErrorAndDefaultMessage($e);
        }
    }

    
}
