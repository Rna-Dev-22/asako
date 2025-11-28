<?php

namespace App\Services;

use App\Models\TaskCard;
use App\Models\TaskCardAttachment;
use App\Models\TaskCardComment;
use App\Models\TaskCardMember;
use App\Models\TaskColumn;
use App\Models\TaskCardResponsibleMember;
use App\Models\VTaskCardCommentLib;
use App\Models\VTaskCardCommentsLib;
use App\Models\VTaskCardFullInfo;
use App\Models\VTaskCardsLib;
use App\Models\VTaskColumnsGlobalInfo;
use App\Models\VTaskColumnWithNbCard;
use App\Repositories\TaskCardResponsibleRepository;
use Illuminate\Support\Carbon;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;
use InvalidArgumentException;
use App\Repositories\TaskRepository; 


class TaskService {
    protected $taskCardService;
    protected $taskColumnService;
    protected $taskCardCommentService;
    protected $userService;
    protected $taskCardMemberService;
    protected $taskCardAttachmentService;
    protected $notificationService;
    protected $taskCardResponsibleRepository;
    protected $taskRepository;

    public function __construct(
        TaskCardService $taskCardService, 
        TaskColumnService $taskColumnService, 
        TaskCardCommentService $taskCardCommentService, 
        UserService $userService, 
        TaskCardMemberService $taskCardMemberService,
        NotificationService $notificationService,
        TaskCardAttachmentService $taskCardAttachmentService,
        TaskCardResponsibleRepository $taskCardResponsibleRepository,
        TaskRepository $taskRepository)
    {
        $this->taskCardService = $taskCardService;
        $this->taskColumnService = $taskColumnService;
        $this->taskCardCommentService = $taskCardCommentService;
        $this->userService = $userService;
        $this->taskCardMemberService = $taskCardMemberService;
        $this->taskCardAttachmentService = $taskCardAttachmentService;
        $this->notificationService = $notificationService;
        $this->taskCardResponsibleRepository = $taskCardResponsibleRepository;
        $this->taskRepository = $taskRepository;
    }

    public function deleteCard(int $cardId, $columnId) : void {
        $this->taskCardService->remove($cardId, $columnId);
    }
    
    public function deleteColumn(int $projectId, int $columnId) : void {
        $this->taskColumnService->remove($projectId, $columnId);
    }

    public function checkCard(int $cardId) : void {
        $this->taskCardService->check($cardId);
    }

    public function uncheckCard(int $cardId) : void {
        $this->taskCardService->uncheck($cardId);
    }

    public function modifyCardName(string $newName, int $cardId) : void {
        $this->taskCardService->updateCardName($newName, $cardId);
    }

    public function modifyColumnTitle($newTitle, $columnId) : void {
        $this->taskColumnService->updateTitle($newTitle, $columnId);
    }

    public function removeAttachment(int $attachmentId) : void {
        $this->taskCardAttachmentService->removeAttachment($attachmentId);
    }

    public function getAttachmentByPath(string $path) : TaskCardAttachment {
        return  $this->taskCardAttachmentService->getAttachmentByPath($path);
    }

    public function getCardAttachments(int $cardId) : Collection {
        return $this->taskCardAttachmentService->getAttachmentsByCard($cardId);
    }

    public function addAttachment($attachment, int $userId,  int $projectId, int $columnId, int $cardId) : void {     
        $path = 'tasks/' . $projectId . '/' . $columnId . '/' . $cardId;
        DB::transaction(function () use ($path, $attachment, $cardId, $userId, $projectId) {
            $filePath = $attachment['attachment']->store($path, 's3', 'public');
            $data = [
                'attachment' => $filePath,
                'user_id' => $userId,
                'task_card_id' => $cardId,
                'send_at' => $attachment['send_at'],
                'filename' => $attachment['attachment']->getClientOriginalName()
            ];
            $this->taskCardAttachmentService->addAttachmentToCard($data, $cardId);
            $notification = $this->notificationService->getNewAttachmentNotif($cardId);
            $this->notificationService->notifyMembers($projectId, $cardId, $notification);
        });
    }

    public function changeColumnPosition(int $columnId, int $projectId, int $position) : void {
        $this->taskColumnService->changeColumnPosition($columnId, $projectId, $position);
    }

    public function getColumnNumberInProject(int $projectId) : int {
        return $this->taskColumnService->getColumnNumberInProject($projectId);
    }    
    
    /**
     * Déplace une carte et met à jour la colonne des responsables associés
     *
     * @param int $cardId
     * @param int $columnId
     * @param int $position
     * @return void
     */
    public function moveCard(int $cardId, int $columnId, int $position) : void
    {
        $this->taskCardService->moveCard($cardId, $columnId, $position);
    }

    public function getTaskColumnById($columnId) : VTaskColumnWithNbCard {
        return $this->taskColumnService->getById($columnId);
    }

    public function getTaskColumnByProject($projectId) : Collection {
        return $this->taskColumnService->getByProject($projectId);
    }

    public function addMemberToCard(int $userId, int $cardId, int $projectId) : TaskCardMember {
        $data = $this->taskCardMemberService->addMemberToCard($userId, $cardId);
        $notification = $this->notificationService->getAttributionMemberNotif($cardId);
        $this->notificationService->notifyMembers($projectId, $cardId, $notification);
        return $data;
    }

    public function removeMemberFromCard(int $userId, int $cardId) : void {
        $this->taskCardMemberService->removeMemberFromCard($userId, $cardId);
    }

    public function getProjectUserInAndNotInCardByName(string $name, int $cardId) : array {
        return [
            'user_not_in_card' => $this->userService->getUserInProjectButNotInCardByName($name, $cardId),
            'user_in_card' => $this->userService->getUserInCardByName($name, $cardId)
        ];
    }
    
    public function getUserInProjectButNotInCardByName(string $name, int $cardId) : Collection {
        return $this->userService->getUserInProjectButNotInCardByName($name, $cardId);
    }

    /**
     * updateCardPeriode Met à jour le période d'execution de la carte
     *
     * @param  mixed $periode - $data = ['start_date', 'due_date', 'due_time']
     * @param  mixed $cardId
     * @return void
     */
    public function updateCardPeriode(array $periode, int $cardId) : void {
        $data = [];
        try {
            if (isset($periode['start_date'])) {
                $data['start_date'] = Carbon::createFromFormat('d/m/Y', $periode['start_date']);
            }
            if (isset($periode['due_date']) && isset($periode['due_time'])) {
                $dueDateTimeString = $periode['due_date'] . ' ' . $periode['due_time'];
                $data['due_datetime'] = Carbon::createFromFormat('d/m/Y H:i', $dueDateTimeString);
            }
            $this->taskCardService->updateCardPeriode($data, $cardId);
        } catch (\Exception $e) {
            throw new InvalidArgumentException('Format de date non valide.', 0, $e);
        }
    }

    
    /**
     * addNewCommentToCard Ajoute un nouveau commentaire dans une carte.
     *
     * @param  mixed $comment
     * @param  mixed $userId
     * @param  mixed $cardId
     * @return VTaskCardCommentsLib
     */
    public function addNewCommentToCard(array $comment, int $userId, int $cardId, $projectId) : VTaskCardCommentsLib {
        $data = $this->taskCardCommentService->addCommentToCard($comment, $userId, $cardId);
        $notification = $this->notificationService->getNewCommentsNotif($cardId);
        $this->notificationService->notifyMembers($projectId, $cardId, $notification);
        return $data;
    }

    public function getCardComments(int $cardId) : Collection {
        return $this->taskCardCommentService->getCommentsByCard($cardId);
    }

    public function modifyCommentFromCard(array $comment, int $commentId) : void {
        $this->taskCardCommentService->modifyCommentFromCard($comment, $commentId);
    }
    
    public function removeCommentFromCard(int $commentId) : void {
        $this->taskCardCommentService->removeCommentFromCard($commentId);
    }
    

    
    /**
     * getTaskCardById Récupère tous les informations d'une carte par son Id
     *
     * @param  mixed $taskCardId
     * @return VTaskCardFullInfo
     */
    public function getTaskCardById(int $taskCardId) : TaskCard 
    { 
        $card = TaskCard::with('taskColumn') 
        ->findOrFail($taskCardId);
        
        $card->comments = $this->taskCardCommentService->getCommentsByCard($taskCardId);
        $card->attachments = $this->taskCardAttachmentService->getAttachmentsByCard($taskCardId);
    
        return $card;
    }
    
    /**
     * updateCardDescription Met à jour la description d'une carte dans une colonne
     *
     * @param  mixed $description
     * @param  mixed $taskCardId
     * @return void
     */
    public function updateCardDescription(string $description, int $taskCardId) : void {
        $this->taskCardService->updateCardDescription($description, $taskCardId);
    }
        
    /**
     * getAllTaskColumnWithTheirCardsByProject Récupère toutes les colonnes et les cartes qui le compose dans un projet
     *
     * @param  mixed $projectId
     * @return array
     */
    public function getAllTaskColumnWithTheirCardsByProject(int $projectId) : array {
        $columns = $this->taskColumnService->getTaskColumnGlobalInfoByProject($projectId);
        $sortedColumns = $columns->map(function ($column) {

            $cardsArray = collect($column['cards']);
            
            if ($cardsArray->isNotEmpty()) {
                $cardIds = $cardsArray->pluck('id')->all();
                $eloquentCards = TaskCard::whereIn('id', $cardIds)
                    ->with('responsibles')
                    ->get()
                    ->keyBy('id');
                $cardsWithResponsibles = $cardsArray->map(function ($card) use ($eloquentCards) {
                return $eloquentCards->get($card['id']) ? $eloquentCards->get($card['id'])->toArray() : $card;
            });
            $column['cards'] = $cardsWithResponsibles->sortBy('position')->values()->all();

            } else {
                $column['cards'] = [];
            }
            return $column;
        });

        return $sortedColumns->sortBy('position')->values()->all();
    }

    /**
     * addNewColumnToTaskProject Ajoute une nouvelle colonne au tâche d'un projet.
     *
     * @param  mixed $data
     * @param  mixed $projectId
     * @return VTaskColumnsGlobalInfo
     */
    public function addNewColumnToTaskProject(array $data, int $projectId) : VTaskColumnsGlobalInfo {
        $data['project_id'] = $projectId;
        return $this->taskColumnService->addNewTaskColumn($data);
    }
    
    /**
     * addNewCardToAColonneInTaskProject Ajoute une nouvelle carte dans une colonne des tâches d'un projet.
     *
     * @param  mixed $data
     * @param  mixed $columnId
     * @return TaskCard
     */
    public function addNewCardToAColonneInTaskProject(array $data, int $columnId) : TaskCard {
        $data['task_column_id'] = $columnId;
        $data['description'] = "";
        $data['position'] = $this->taskColumnService->getById($columnId)->nb_card + 1;
        return $this->taskCardService->AddNewTaskCard($data);
    }
    
    public function addResponsible(array $data): TaskCardResponsibleMember
    {
        $responsible = $this->taskCardResponsibleRepository->createOrRestore($data);
        return $responsible;
    }
    public function getResponsibleMembers(int $projectId, int $columnId, int $cardId): array
    {
        $responsibles = $this->taskCardResponsibleRepository
            ->findByCardDetails($projectId, $columnId, $cardId);

        return $responsibles
            ->map(function (TaskCardResponsibleMember $item) {
                return [
                    'user_id'        => $item->user_id,
                    'first_name'     => $item->user->first_name,
                    'last_name'      => $item->user->last_name,
                    'point'          => (int) $item->point,
                    'column_title'   => $item->taskColumn->title,
                    'task_column_id' => $item->task_column_id,
                    'created_at'     => $item->created_at
                                        ? Carbon::parse($item->created_at)->toDateTimeString()
                                        : null,
                ];
            })
            ->toArray();
    }
    

   public function updateResponsiblePoint(float $point, ?string $createdAt, int $projectId, int $columnId, int $cardId, int $userId): bool
    {
        $createdAtCarbon = null;
        if ($createdAt) {
            try {
                $createdAtCarbon = \Illuminate\Support\Carbon::parse($createdAt);
            } catch (\Exception $e) {
                throw new \InvalidArgumentException("Format de date invalide pour 'created_at'");
            }
        }

        $updated = $this->taskCardResponsibleRepository->updatePoint(
            $cardId,
            $userId,
            $columnId,
            $point,
            $createdAtCarbon
        );

        DB::commit();
        return $updated;
    }
    public function deleteResponsible(int $cardId, int $userId, int $taskColumnId): bool
    {
        return $this->taskCardResponsibleRepository->deleteResponsible($cardId, $userId, $taskColumnId);
    }

    public function searchResponsibleMembers($projectId, $columnId, $cardId, $search, $column)
    {
        return $this->taskCardResponsibleRepository->searchResponsibleMembers($projectId, $columnId, $cardId, $search, $column);
    }

    public function getPointsByResponsible($cardId)
    {
        return $this->taskCardResponsibleRepository->getPointsByResponsible($cardId);
    }

    public function getResponsibleMembersPaginated($projectId, $taskColumnId, $taskCardId, $search = '', $perPage = 5,$filters=[])
    {
        return $this->taskCardResponsibleRepository->findByCardPaginated(
            $projectId, $taskColumnId, $taskCardId, $search, $perPage, $filters
        );
    }    
      
    public function getProjectRemunerationsPaginated($projectId, $perPage = 5, $page = 1, $filters = [], $year = null, $month = null) 
    {
        return $this->taskCardResponsibleRepository->getRemunerationsByProjectPaginated(
            $projectId, $perPage, $page, $filters, $year, $month
        );
    }

    public function getRemunerationFilterOptions($projectId)
    {
        return $this->taskCardResponsibleRepository->getRemunerationFilterOptions($projectId);
    }
    

    public function getTaskColumnsWithCardsAndResponsibles(int $projectId): array
    {
        $columns = $this->taskColumnService->getTaskColumnGlobalInfoByProject($projectId);

        $columnsWithCards = $columns->map(function($col) {
            $col['cards'] = collect($col['cards'])->map(function($card) {
                $card['responsibles'] = $card->responsibleMembers ?? [];
                return $card;
            })->sortBy('position')->values()->all();
            return $col;
        });

        return $columnsWithCards->sortBy('position')->values()->all();
    }


    /**
     * Récupère l'historique des tâches paginé pour un membre.
     *
     * @param int $projectId
     * @param int $memberId
     * @param int $perPage
     * @param int $page
     * @param array $filters
     * @param int|null $year
     * @param int|null $month
     * @return \Illuminate\Contracts\Pagination\LengthAwarePaginator
     */
    public function getMemberTaskHistoryPaginated(
        int $projectId,
        int $memberId,
        int $perPage = 10,
        int $page = 1,
        array $filters = []
    ) {

        return $this->taskCardResponsibleRepository->getMemberTaskHistoryPaginated(
            $projectId,
            $memberId,
            $perPage,
            $page,
            $filters
        );
    }
}