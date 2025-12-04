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

    public function getTaskCardById(int $projectId, int $columnId, int $cardId) : JsonResponse {
        try {
            $taskCard = $this->taskService->getTaskCardById($cardId);
            return response()->json($taskCard);
        } catch (Exception $e) {
            return $this->responseWithErrorAndDefaultMessage($e);
        }
    }
    
    public function updateCardPeriode(TaskCardPeriodeRequest $request, int $projectId, int $columnId, int $cardId) : JsonResponse {
        try {
            $data = $request->validated();
            $this->taskService->updateCardPeriode($data, $cardId);
            return response()->json(null, 204);
        } catch (Exception $e) {
            return $this->responseWithErrorAndDefaultMessage($e);
        }
    }
        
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

   public function deleteResponsible(int $projectId, int $columnId, int $cardId, int $userId): JsonResponse
    {
        try {
            $success = $this->taskService->deleteResponsible($cardId, $userId, $columnId);
            if ($success) {
                return response()->json(['message' => 'Responsable supprimé avec succès'], 200);
            }
            return response()->json(['message' => 'Responsable non trouvé'], 404);
        } catch (Exception $e) {
            return $this->responseWithErrorAndDefaultMessage($e );
        }
    }

    public function updateResponsiblePoint(Request $request, int $projectId, int $columnId, int $cardId, int $userId, string $point): JsonResponse
    {
        $validated = $request->validate([
            'point' => 'required|numeric|min:1',
            'created_at' => 'nullable|date_format:Y-m-d\TH:i'
        ]);

        try {
            $updated = $this->taskService->updateResponsiblePoint(
                (float) $validated['point'],
                $validated['created_at'] ?? null,
                $projectId,
                $columnId,
                $cardId,
                $userId
            );

            return $updated
                ? response()->json(['message' => 'Point et date mis à jour avec succès'])
                : response()->json(['message' => 'Membre ou carte introuvable'], 404);
        } catch (\Exception $e) {
            return response()->json(['message' => $e->getMessage()], 500);
        }
    }
    /**
     * Recherche des responsables par nom et colonne.
     */
    public function searchResponsibleMembers(Request $request, int $projectId, int $columnId, int $cardId): JsonResponse
    {
        try {
            $search = $request->input('search', '');
            $column = $request->input('column', '');
            $members = $this->taskService->searchResponsibleMembers($projectId, $columnId, $cardId, $search, $column);
            return response()->json($members);
        } catch (\Exception $e) {
            return $this->responseWithErrorAndDefaultMessage($e);
        }
    }

    /**
     * Récupère les points par responsable pour une carte donnée.
     */
    public function getPointsByResponsible(int $projectId, int $columnId, int $cardId): JsonResponse
    {
        try {
            $points = $this->taskService->getPointsByResponsible($cardId);
            return response()->json($points);
        } catch (\Exception $e) {
            return $this->responseWithErrorAndDefaultMessage($e);
        }
    }

    /**
     * Liste paginée des responsables assignés à une carte.
     */
    public function getResponsibleMembersPaginated(Request $request, int $projectId, int $taskColumnId, int $taskCardId): JsonResponse
    {
        try {
            $perPage = (int) $request->get('per_page', 5);
            $search = $request->get('search', '');

            $filters = [
                'responsible_id' => $request->get('responsible_id'),
                'column_id'      => $request->get('column_id'),
                'min_points'     => $request->get('min_points'),
            ];

            $result = $this->taskService->getResponsibleMembersPaginated(
                $projectId, $taskColumnId, $taskCardId, $search, $perPage, $filters
            );

            $data = $result->getCollection()->map(function ($item) {
                return [
                    'id'            => $item->id,
                    'first_name'    => $item->user->first_name,
                    'last_name'     => $item->user->last_name,
                    'column_title'  => $item->taskColumn->title,
                    'created_at'    => $item->created_at,
                    'point'         => $item->point,
                    'user_id'       => $item->user_id,
                    'task_column_id'=> $item->task_column_id,
                ];
            })->values();

            return response()->json([
                'data'         => $data,
                'current_page' => $result->currentPage(),
                'last_page'    => $result->lastPage(),
                'per_page'     => $result->perPage(),
                'total'        => $result->total(),
            ]);
        } catch (\Exception $e) {
            return $this->responseWithErrorAndDefaultMessage($e);
        }
    }

    public function getProjectRemunerationsPaginated(Request $request, int $projectId): JsonResponse
    {
        try {
            $page = $request->get('page', 1);
            $perPage = $request->get('per_page', 5);
            $year = $request->get('year');
            $month = $request->get('month');
            $filters = [
                'name' => trim($request->get('name', '')),
                'profil' => $request->get('profil', ''),
                'role' => $request->get('role', ''),
            ];

            $remunerations = $this->taskService->getProjectRemunerationsPaginated(
                $projectId, $perPage, $page, $filters, $year, $month
            );

            return response()->json($remunerations);
        } catch (\Exception $e) {
            return $this->responseWithErrorAndDefaultMessage($e);
        }
    }

    public function getRemunerationFilterOptions(int $projectId): JsonResponse
    {
        try {
            $options = $this->taskService->getRemunerationFilterOptions($projectId);
            return response()->json($options);
        } catch (\Exception $e) {
            return $this->responseWithErrorAndDefaultMessage($e);
        }
    }

    public function getMemberTaskHistoryPaginated(Request $request, int $projectId, int $memberId): JsonResponse
    {

        try {
            $page = (int) $request->get('page', 1);
            $perPage = (int) $request->get('per_page', 10);
            $year = $request->get('year');
            $month = $request->get('month');
            $startDate = $request->get('start_date');
            $endDate = $request->get('end_date');
            $status = $request->get('status');
            $isLate = $request->get('is_late');
            $dueToday = $request->get('due_today');
            $dueThisWeek = $request->get('due_this_week');
            $hasNoDueDate = $request->get('has_no_due_date');
            $filters = [
                'year' => $year,
                'month' => $month,
                'start_date' => $startDate,
                'end_date' => $endDate,
                'status' => $status,
                'is_late' => $isLate,
                'due_today' => $dueToday,
                'due_this_week' => $dueThisWeek,
                'has_no_due_date' => $hasNoDueDate,
            ];
            $tasks = $this->taskService->getMemberTaskHistoryPaginated(
                $projectId,
                $memberId,
                $perPage,
                $page,
                $filters
            );
            return response()->json($tasks);
        } catch (\Exception $e) {
            return $this->responseWithErrorAndDefaultMessage($e);
        }
    }
}