<?php

namespace App\Http\Controllers;

use App\Http\Requests\AddAttachmentRequest;
use App\Http\Requests\CommentToCardRequest;
use App\Http\Requests\MoveCardRequest;
use App\Http\Requests\MoveColumnRequest;
use App\Http\Requests\TaskCardPeriodeRequest;
use App\Http\Requests\TaskCardRequest;
use App\Http\Requests\TaskColumnRequest;
use App\Http\Requests\TaskResponsibleRequest;
use App\Services\TaskService;
use Exception;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class TaskController extends ConnectedController
{
    protected $taskService;

    public function __construct(TaskService $taskService)
    {
        parent::__construct();
        $this->taskService = $taskService;
    }

    public function deleteCard(int $projectId, int $columnId, int $cardId) : JsonResponse {
        try {
            $this->taskService->deleteCard($cardId, $columnId);
            return response()->json(null, 204);
        } catch (Exception $e) {
            return $this->responseWithErrorAndDefaultMessage($e);
        }
    }
    
    public function deleteColumn(int $projectId, int $columnId) : JsonResponse {
        try {
            $this->taskService->deleteColumn($projectId, $columnId);
            return response()->json(null, 204);
        } catch (Exception $e) {
            return $this->responseWithErrorAndDefaultMessage($e);
        }
    }

    public function uncheckCard(int $projectId, int $columnId, int $cardId) : JsonResponse {
        try {
            $this->taskService->uncheckCard($cardId);
            return response()->json(null, 204);
        } catch (Exception $e) {
            return $this->responseWithErrorAndDefaultMessage($e);
        }
    }
    
    public function checkCard(int $projectId, int $columnId, int $cardId) : JsonResponse {
        try {
            $this->taskService->checkCard($cardId);
            return response()->json(null, 204);
        } catch (Exception $e) {
            return $this->responseWithErrorAndDefaultMessage($e);
        }
    }

    public function modifyCardName(Request $request, int $projectId, int $columnId, int $cardId) : JsonResponse {
        try {
            $name = $request->input('name');
            $this->taskService->modifyCardName($name, $cardId);
            return response()->json(null, 204);
        } catch (Exception $e) {
            return $this->responseWithErrorAndDefaultMessage($e);
        }
    }

    public function modifyColumnTitle(Request $request, int $projectId, int $columnId) : JsonResponse {
        try {
            $newTitle = $request->input('title');
            $this->taskService->modifyColumnTitle($newTitle, $columnId);
            return response()->json(null, 204);
        } catch (Exception $e) {
            return $this->responseWithErrorAndDefaultMessage($e);
        }
    }

    public function getCardComments(int $projectId, int $columnId, int $cardId) : JsonResponse {
        try {
            $data = $this->taskService->getCardComments($cardId);
            return response()->json($data);
        } catch (Exception $e) {
            return $this->responseWithErrorAndDefaultMessage($e);
        }
    }

    public function removeAttachment(int $projectId, int $columnId, int $cardId, int $attachmentId) : JsonResponse {
        try {
            $data = $this->taskService->removeAttachment($attachmentId);
            return response()->json(null, 204);
        } catch (Exception $e) {
            return $this->responseWithErrorAndDefaultMessage($e);
        }
    }

    public function getAttachmentsByCard(int $projectId, int $columnId, int $cardId) : JsonResponse {
        try {
            $data = $this->taskService->getCardAttachments($cardId);
            return response()->json($data);
        } catch (Exception $e) {
            return $this->responseWithErrorAndDefaultMessage($e);
        }
    }

    public function addAttachment(AddAttachmentRequest $request, int $projectId, int $columnId, int $cardId) : JsonResponse {
        try {
            $data = $request->validated();
            $userId = auth()->id();
            $this->taskService->addAttachment($data, $userId, $projectId, $columnId, $cardId);
            return response()->json(null, 204);
        } catch (Exception $e) {
            return $this->responseWithErrorAndDefaultMessage($e);
        }
    }

    public function moveColumn(MoveColumnRequest $request, int $projectId, int $columnId) : JsonResponse {
        try {
            $data = $request->validated();
            $this->taskService->changeColumnPosition($columnId, $projectId, $data['position']);
            return response()->json(null, 204);
        } catch (Exception $e) {
            return $this->responseWithErrorAndDefaultMessage($e);
        }
    }

    public function getNbColumn(int $projectId) : JsonResponse {
        try {
            $nb = $this->taskService->getColumnNumberInProject($projectId);
            return response()->json($nb);
        } catch (Exception $e) {
            return $this->responseWithErrorAndDefaultMessage($e);
        }
    }

    public function moveCard(MoveCardRequest $request, int $projectId, int $columnId, int $cardId) : JsonResponse {
        try {
            $data = $request->validated();
            $this->taskService->moveCard($cardId, $data['column'], $data['position']);
            return response()->json(null, 204);
        } catch (Exception $e) {
            return $this->responseWithErrorAndDefaultMessage($e);
        }
    }

    public function getColumnById(int $projectId, int $columnId) : JsonResponse {
        try {
            $data = $this->taskService->getTaskColumnById($columnId);
            return response()->json($data);
        } catch (Exception $e) {
            return $this->responseWithErrorAndDefaultMessage($e);
        }
    }

    public function getColumnByProject(int $projectId) : JsonResponse {
        try {
            $data = $this->taskService->getTaskColumnByProject($projectId);
            return response()->json($data);
        } catch (Exception $e) {
            return $this->responseWithErrorAndDefaultMessage($e);
        }
    }
    
    public function addMemberToCard (Request $request, int $projectId, int $columnId, int $cardId) : JsonResponse {
        try {
            $userId = $request->input('user_id');
            $data = $this->taskService->addMemberToCard($userId, $cardId, $projectId);
            return response()->json($data);
        } catch (Exception $e) {
            return $this->responseWithErrorAndDefaultMessage($e);
        }
    }

    public function removeMemberFromCard (int $projectId, int $columnId, int $cardId, int $userId) : JsonResponse {
        try {
            $this->taskService->removeMemberFromCard($userId, $cardId);
            return response()->json(null, 204);
        } catch (Exception $e) {
            return $this->responseWithErrorAndDefaultMessage($e);
        }
    }

    public function getMemberInAndNotInCard (Request $request, int $projectId, int $columnId, int $cardId) : JsonResponse {
        try {
            $name = $request->input('name') ?? "";
            $data = $this->taskService->getProjectUserInAndNotInCardByName($name, $cardId);
            return response()->json($data);
        } catch (Exception $e) {
            return $this->responseWithErrorAndDefaultMessage($e);
        }
    }

    public function removeComment(int $projectId, int $columnId, int $cardId, int $commentId) : JsonResponse {
        try {
            $this->taskService->removeCommentFromCard($commentId);
            return response()->json(null, 204);
        } catch (Exception $e) {
            return $this->responseWithErrorAndDefaultMessage($e);
        }
    }

    public function modifyComment(CommentToCardRequest $request, int $projectId, int $columnId, int $cardId, int $commentId) : JsonResponse {
        try {
            $data = $request->validated();
            $this->taskService->modifyCommentFromCard($data, $commentId);
            return response()->json(null, 204);
        } catch (Exception $e) {
            return $this->responseWithErrorAndDefaultMessage($e);
        }
    }

    public function addResponsible(TaskResponsibleRequest $request): JsonResponse
    {
        $data = $request->validated();
        try {
            $responsible = $this->taskService->addResponsible(
                $data               
            );
            return response()->json($responsible);
        } catch (\Exception $e) {
            return $this->responseWithErrorAndDefaultMessage($e);
        }
    }

    public function getResponsibleMembers(int $projectId, int $columnId, int $cardId): JsonResponse
    {
        try {
            $members = $this->taskService->getResponsibleMembers($projectId, $columnId, $cardId);
            return response()->json($members);
        } catch (\Exception $e) {
            return $this->responseWithErrorAndDefaultMessage($e);
        }
    }

    /**
     * addComment Ajoute un nouveau commentaire dans les cartes
     *
     * @param CommentToCardRequest $request
     * @param int $projectId
     * @param int $columnId
     * @param int $cardId
     * @return JsonResponse
     */
    public function addComment(CommentToCardRequest $request, int $projectId, int $columnId, int $cardId) : JsonResponse {
        $comment = $request->validated();
        try {
            $userId = auth()->id();
            $taskCardComment = $this->taskService->addNewCommentToCard($comment, $userId, $cardId, $projectId);
            return response()->json($taskCardComment, 201);
        } catch (Exception $e) {
            return $this->responseWithErrorAndDefaultMessage($e);
        }
    }

    /**
     * getTaskCardById Récupère toutes les informations d'une carte par son id
     *
     * @param int $projectId
     * @param int $columnId
     * @param int $cardId
     * @return JsonResponse
     */
    public function getTaskCardById(int $projectId, int $columnId, int $cardId) : JsonResponse {
        try {
            $taskCard = $this->taskService->getTaskCardById($cardId);
            return response()->json($taskCard);
        } catch (Exception $e) {
            return $this->responseWithErrorAndDefaultMessage($e);
        }
    }
    
    /**
     * updateCardPeriode Met à jour la période d'execution de la carte
     *
     * @param TaskCardPeriodeRequest $request
     * @param int $projectId
     * @param int $columnId
     * @param int $cardId
     * @return JsonResponse
     */
    public function updateCardPeriode(TaskCardPeriodeRequest $request, int $projectId, int $columnId, int $cardId) : JsonResponse {
        try {
            $data = $request->validated();
            $this->taskService->updateCardPeriode($data, $cardId);
            return response()->json(null, 204);
        } catch (Exception $e) {
            return $this->responseWithErrorAndDefaultMessage($e);
        }
    }
        
    /**
     * updateCardDescription Met à jour la description d'une carte dans une colonne
     *
     * @param Request $request
     * @param int $projectId
     * @param int $columnId
     * @param int $taskCardId
     * @return JsonResponse
     */
    public function updateCardDescription(Request $request, int $projectId, int $columnId, int $taskCardId) : JsonResponse {
        try {
            $description = $request->input('description');
            $this->taskService->updateCardDescription($description, $taskCardId);
            return response()->json(null, 204);
        } catch (Exception $e) {
            return $this->responseWithErrorAndDefaultMessage($e);
        }
    }

    /**
     * getTasks Récupère toutes les colonnes et cartes dans un projet
     *
     * @param int $projectId
     * @return JsonResponse
     */
    public function getTasks(int $projectId) : JsonResponse {
        try {
            $data = $this->taskService->getAllTaskColumnWithTheirCardsByProject($projectId);
            return response()->json($data);
        } catch (Exception $e) {
            return $this->responseWithErrorAndDefaultMessage($e);
        }
    }
    /**
     * addColumnToProject
     *
     * @param TaskColumnRequest $request
     * @param int $projectId
     * @return JsonResponse
     */
    public function addColumnToProject(TaskColumnRequest $request, int $projectId) : JsonResponse {
        try {
            $taskColumn = $request->validated();
            $added = $this->taskService->addNewColumnToTaskProject($taskColumn, $projectId);
            return response()->json($added, 201);
        } catch (Exception $e) {
            return $this->responseWithErrorAndDefaultMessage($e);
        }
    }

    public function addCardToColumn(TaskCardRequest $request, int $projectId, int $columnId) : JsonResponse {
        try {
            $taskCard = $request->validated();
            $added = $this->taskService->addNewCardToAColonneInTaskProject($taskCard, $columnId);
            return response()->json($added, 201);
        } catch (Exception $e) {
            return $this->responseWithErrorAndDefaultMessage($e);
        }
    }

    /**
     * deleteResponsible Supprime un responsable (soft delete)
     *
     * @param int $projectId
     * @param int $columnId
     * @param int $cardId
     * @param int $userId
     * @return JsonResponse
     */
   public function deleteResponsible(int $projectId, $columnId, int $cardId, $userId): JsonResponse
    {
        $userId = (int) $userId;  // cast
        $columnId = (int) $columnId;
        try {
            // On n’utilise plus $columnId ici
            $success = $this->taskService->deleteResponsible($cardId, $userId, $columnId);
            if ($success) {
                return response()->json(['message' => 'Responsable supprimé avec succès'], 200);
            }
            return response()->json(['message' => 'Responsable non trouvé'], 404);
        } catch (Exception $e) {
            return $this->responseWithErrorAndDefaultMessage($e );
        }
    }

    public function updateResponsiblePoint(Request $request, int $projectId, int $columnId, int $cardId, int $userId,string $point): JsonResponse
    {
        $point = (int) $point;

        $validated = $request->validate([
            'point' => 'required|numeric|min:1'
        ]);

        try {
            $updated = $this->taskService->updateResponsiblePoint(
                $validated['point'],
                $projectId,
                $columnId,
                $cardId,
                $userId
            );

            return $updated
                ? response()->json(['message' => 'Point updated successfully'])
                : response()->json(['message' => 'Responsible member or card not found'], 404);
                
        } catch (Exception $e) {
            Log::error("Failed to update responsible point", [
                'projectId' => $projectId,
                'cardId' => $cardId,
                'userId' => $userId,
                'error' => $e->getMessage()
            ]);
            return response()->json(['message' => 'Internal server error'], 500);
        }
    }
}