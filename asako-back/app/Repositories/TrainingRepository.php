<?php

namespace App\Repositories;

use Illuminate\Support\Facades\DB;
use App\Models\Training;
use App\Models\TrainingType;
use App\Models\StudentTraining;
use App\Models\StudentPayment;
use App\Models\User;
use App\Models\TrainerTraining;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

class TrainingRepository
{
    public function getAllTrainings(?int $projectId = null): Collection
    {
        return Training::with('training_type')
            ->withCount(['students', 'trainers'])
            ->when(
                $projectId,
                fn ($q) => $q->where('project_id', $projectId),
                fn ($q) => $q->whereRaw('0=1')
            )
            ->orderByDesc('created_at')
            ->get();
    }

    public function getPaginated(int $perPage = 10, ?int $projectId = null): LengthAwarePaginator
    {
        return Training::with('training_type')
            ->withCount(['students', 'trainers'])
            ->when(
                $projectId,
                fn ($q) => $q->where('project_id', $projectId),
                fn ($q) => $q->whereRaw('0=1')
            )
            ->orderByDesc('created_at')
            ->paginate($perPage);
    }

    public function findById(int $trainingId): Training
    {
        return Training::findOrFail($trainingId);
    }
    
    public function getTrainingTypes(): Collection
    {
        return TrainingType::all();
    }

    public function createTrainingType(array $data): TrainingType
    {
        return TrainingType::create($data);
    }

    public function updateTrainingType(int $id, array $data): TrainingType
    {
        $type = TrainingType::findOrFail($id);
        $type->update($data);
        return $type;
    }

    public function deleteTrainingType(int $id): bool
    {
        $type = TrainingType::findOrFail($id);
        if ($type->trainings()->exists()) {
            throw new \RuntimeException("Ce type est utilisé par au moins une formation.");
        }
        return $type->delete();
    }

    public function create(array $data): Training
    {
        return Training::create($data)->load('training_type');
    }

    public function find(int $id, ?int $projectId = null): Training
    {
        return Training::with('training_type')
            ->where('id', $id)
            ->when($projectId, fn ($q) => $q->where('project_id', $projectId))
            ->firstOrFail();
    }

    public function update(int $id, array $data, ?int $projectId = null): Training
    {
        $training = $this->find($id, $projectId);
        $training->update($data);
        return $training->load('training_type');
    }

    public function delete(int $id, ?int $projectId = null): bool
    {
        return $this->find($id, $projectId)->delete();
    }

    public function restore(int $id): Training
    {
        $training = Training::withTrashed()->findOrFail($id);
        $training->restore();
        return $training;
    }

    public function forceDelete(int $id): bool
    {
        return Training::withTrashed()->findOrFail($id)->forceDelete();
    }

    public function getFilteredPaginated(array $filters, int $perPage = 10): LengthAwarePaginator
    {
        $query = Training::with('training_type');

        if (empty($filters['project_id'])) {
            return Training::whereRaw('0=1')->paginate($perPage);
        }

        $query->where('project_id', $filters['project_id']);

        if (!empty($filters['nom'])) {
            $query->where(function ($q) use ($filters) {
                $q->where('nom', 'like', '%' . $filters['nom'] . '%')
                  ->orWhere('description', 'like', '%' . $filters['nom'] . '%');
            });
        }

        if (!empty($filters['start_date'])) {
            $query->whereDate('rentre', '>=', $filters['start_date']);
        }

        if (!empty($filters['end_date'])) {
            $query->whereDate('rentre', '<=', $filters['end_date']);
        }

        if (!empty($filters['prix_min'])) {
            $query->where('prix', '>=', $filters['prix_min']);
        }

        if (!empty($filters['prix_max'])) {
            $query->where('prix', '<=', $filters['prix_max']);
        }

        if (!empty($filters['training_type_id'])) {
            $query->where('training_type_id', $filters['training_type_id']);
        }

        return $query->withCount('students')
                     ->orderByDesc('created_at')
                     ->paginate($perPage);
    }
    
    public function findWithStudentsPaginated(int $trainingId, int $perPage = 10)
    {
        $training = Training::with('training_type')->findOrFail($trainingId);

        $students = $training->students()
            ->orderBy('last_name')
            ->paginate($perPage);

        $students->getCollection()->transform(function ($student) use ($training) {
            $student->training_price = $training->prix;
            
            $student->total_paid_amount = StudentPayment::where('student_id', $student->id)
                ->where('training_id', $training->id)
                ->sum('amount');

            $lastPayment = StudentPayment::where('student_id', $student->id)
                ->where('training_id', $training->id)
                ->orderByDesc('payment_date')
                ->first();

            $student->last_payment_date = $lastPayment ? $lastPayment->payment_date->format('Y-m-d') : null;

            return $student;
        });

        return compact('training', 'students');
    }

    public function findWithTrainersPaginated(int $trainingId, int $perPage = 10)
    {
        $training  = Training::with('training_type')->findOrFail($trainingId);
        $trainers  = $training->trainers()->orderBy('last_name')->paginate($perPage);
        return compact('training', 'trainers');
    }

    public function attachManyStudentsWithRestore(int $trainingId, array $studentIds): void
    {
        foreach ($studentIds as $sid) {
            $existsActive = StudentTraining::where('student_id', $sid)
                ->where('training_id', $trainingId)
                ->whereNull('deleted_at')
                ->exists();
            if ($existsActive) {
                continue;
            }

            $restored = StudentTraining::withTrashed()
                ->where('student_id', $sid)
                ->where('training_id', $trainingId)
                ->whereNotNull('deleted_at')
                ->update(['deleted_at' => null]);

            if (!$restored) {
                StudentTraining::create([
                    'student_id'  => $sid,
                    'training_id' => $trainingId,
                ]);
            }
        }
    }

    public function attachManyTrainersWithRestore(int $trainingId, array $userIds): void
    {
        DB::transaction(function () use ($trainingId, $userIds) {
            $training  = Training::findOrFail($trainingId);
            $projectId = (int) $training->project_id;

            $validIds = User::whereIn('id', $userIds)
                ->whereHas('roles', function ($q) use ($projectId) {
                    $q->where('roles.id', 5)
                    ->where('project_user_roles.project_id', $projectId)
                    ->whereNull('project_user_roles.deleted_at');
                })
                ->pluck('id')
                ->all();

            foreach ($validIds as $uid) {
                $existsActive = TrainerTraining::where('user_id', $uid)
                    ->where('training_id', $trainingId)
                    ->whereNull('deleted_at')
                    ->exists();

                if ($existsActive) continue;

                $restored = TrainerTraining::withTrashed()
                    ->where('user_id', $uid)
                    ->where('training_id', $trainingId)
                    ->whereNotNull('deleted_at')
                    ->update(['deleted_at' => null]);

                if (!$restored) {
                    TrainerTraining::create([
                        'user_id'     => $uid,
                        'training_id' => $trainingId,
                    ]);
                }
            }
        });
    }

    public function softSyncTrainers(int $trainingId, array $newUserIds): void
    {
        DB::transaction(function () use ($trainingId, $newUserIds) {
            $training  = Training::findOrFail($trainingId);
            $projectId = (int) $training->project_id;

            $validNewIds = User::whereIn('id', $newUserIds)
                ->whereHas('roles', function ($q) use ($projectId) {
                    $q->where('roles.id', 5)
                    ->where('project_user_roles.project_id', $projectId)
                    ->whereNull('project_user_roles.deleted_at');
                })
                ->pluck('id')
                ->all();

            $currentIds = TrainerTraining::where('training_id', $trainingId)
                ->whereNull('deleted_at')
                ->pluck('user_id')
                ->all();

            $toDetach          = array_diff($currentIds, $validNewIds);
            $toAttachOrRestore = array_diff($validNewIds, $currentIds);

            if (!empty($toDetach)) {
                TrainerTraining::where('training_id', $trainingId)
                    ->whereIn('user_id', $toDetach)
                    ->delete();
            }

            foreach ($toAttachOrRestore as $uid) {
                $restored = TrainerTraining::withTrashed()
                    ->where('training_id', $trainingId)
                    ->where('user_id', $uid)
                    ->whereNotNull('deleted_at')
                    ->update(['deleted_at' => null]);

                if (!$restored) {
                    TrainerTraining::create([
                        'user_id'     => $uid,
                        'training_id' => $trainingId,
                    ]);
                }
            }
        });
    }

    public function softSyncStudents(int $trainingId, array $newStudentIds): void
    {
        $currentIds = StudentTraining::where('training_id', $trainingId)
            ->whereNull('deleted_at')
            ->pluck('student_id')
            ->all();

        $toDetach = array_diff($currentIds, $newStudentIds);
        $toAttachOrRestore = array_diff($newStudentIds, $currentIds);

        if (!empty($toDetach)) {
            StudentTraining::where('training_id', $trainingId)
                ->whereIn('student_id', $toDetach)
                ->delete();
        }

        foreach ($toAttachOrRestore as $sid) {
            $restored = StudentTraining::withTrashed()
                ->where('training_id', $trainingId)
                ->where('student_id', $sid)
                ->whereNotNull('deleted_at')
                ->update(['deleted_at' => null]);

            if (!$restored) {
                StudentTraining::create([
                    'student_id'  => $sid,
                    'training_id' => $trainingId,
                ]);
            }
        }
    }

    public function getTrainerTrainingsForUserInProject(int $projectId, int $userId): Collection
    {
        return Training::where('project_id', $projectId)
            ->whereHas('trainers', function ($q) use ($userId) {
                $q->where('users.id', $userId);
            })
            ->orderBy('nom')
            ->get(['id','nom']);
    }

    public function softSyncTrainingsForTrainer(int $projectId, int $userId, array $newTrainingIds): void
    {
        $isTrainerInProject = \App\Models\User::where('id', $userId)
            ->whereHas('roles', function ($q) use ($projectId) {
                $q->where('roles.id', 5)
                ->where('project_user_roles.project_id', $projectId)
                ->whereNull('project_user_roles.deleted_at');
            })
            ->exists();

        if (!$isTrainerInProject) {
            return;
        }

        $projectTrainingIds = \App\Models\Training::where('project_id', $projectId)->pluck('id')->all();

        $validNewIds = array_values(array_intersect($newTrainingIds, $projectTrainingIds));

        $currentIds = \App\Models\TrainerTraining::where('user_id', $userId)
            ->whereIn('training_id', $projectTrainingIds)
            ->whereNull('deleted_at')
            ->pluck('training_id')
            ->all();

        $toDetach = array_diff($currentIds, $validNewIds);
        $toAttachOrRestore = array_diff($validNewIds, $currentIds);

        if (!empty($toDetach)) {
            \App\Models\TrainerTraining::where('user_id', $userId)
                ->whereIn('training_id', $toDetach)
                ->delete();
        }

        foreach ($toAttachOrRestore as $tid) {
            $restored = \App\Models\TrainerTraining::withTrashed()
                ->where('user_id', $userId)
                ->where('training_id', $tid)
                ->whereNotNull('deleted_at')
                ->update(['deleted_at' => null]);

            if (!$restored) {
                \App\Models\TrainerTraining::create([
                    'user_id'     => $userId,
                    'training_id' => $tid,
                ]);
            }
        }
    }

    public function forceDetachAllTrainerTrainingsInProject(int $projectId, int $userId): void
    {
        $trainingIds = \App\Models\Training::where('project_id', $projectId)->pluck('id')->all();

        if (empty($trainingIds)) {
            return;
        }

        \App\Models\TrainerTraining::where('user_id', $userId)
            ->whereIn('training_id', $trainingIds)
            ->delete();
    }
}

