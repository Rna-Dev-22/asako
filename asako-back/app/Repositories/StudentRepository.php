<?php

namespace App\Repositories;

use App\Models\Student;
use App\Models\StudentTraining;
use Illuminate\Support\Facades\DB;

class StudentRepository
{
    public const DEFAULT_PER_PAGE = 20;

    public function create(array $data)
    {
        $trainingIds = $data['training_ids'] ?? [];
        unset($data['training_ids']);

        return DB::transaction(function () use ($data, $trainingIds) {
            $student = Student::create($data);

            if (!empty($trainingIds)) {
                $this->softSyncTrainings($student->id, $trainingIds);
            }
            return $student->load(['trainings']);
        });
    }

    public function all($projectId)
    {
        return Student::where('project_id', $projectId)->get();
    }

    public function find($id)
    {
        return Student::with(['trainings', 'promotions.trainings'])->find($id);
    }

    public function update($id, array $data)
    {
        $trainingIds = $data['training_ids'] ?? null;
        unset($data['training_ids']);

        return DB::transaction(function () use ($id, $data, $trainingIds) {
            $student = Student::findOrFail($id);
            $student->update($data);

            if (is_array($trainingIds)) {
                $this->softSyncTrainings($student->id, $trainingIds);
            }

            return $student->load(['trainings']);
        });
    }

    public function delete($id)
    {
        $student = Student::findOrFail($id);
        return $student->delete();
    }

    public function getPaginated($perPage = self::DEFAULT_PER_PAGE, $filters = [])
    {
        $query = Student::query();

        if (empty($filters['project_id'])) {
            return Student::whereRaw('0 = 1')->paginate($perPage);
        }
        $query->where('project_id', $filters['project_id']);

        if (!empty($filters['nom_prenom'])) {
            $needle = mb_strtolower(trim($filters['nom_prenom']));
            $query->where(function ($q) use ($needle) {

                $q->whereRaw("LOWER(CONCAT(COALESCE(last_name,''),' ',COALESCE(first_name,''))) LIKE ?", ["%{$needle}%"])

                ->orWhereRaw("LOWER(last_name) LIKE ?", ["%{$needle}%"])
                ->orWhereRaw("LOWER(first_name) LIKE ?", ["%{$needle}%"]);
            });
        }

        if (!empty($filters['email'])) {
            $mail = mb_strtolower(trim($filters['email']));
            $query->whereRaw("LOWER(COALESCE(email,'')) LIKE ?", ["%{$mail}%"]);
        }

        if (!empty($filters['facebook'])) {
            $fb = mb_strtolower(trim($filters['facebook']));
            $query->where(function ($q) use ($fb) {
                $q->whereRaw("LOWER(COALESCE(facebook_name,'')) LIKE ?", ["%{$fb}%"])
                ->orWhereRaw("LOWER(COALESCE(facebook_link,'')) LIKE ?", ["%{$fb}%"]);
            });
        }
        $query->with(['trainings', 'promotions.training']); 

        return $query
            ->orderBy('last_name', 'asc')
            ->orderBy('first_name', 'asc')
            ->paginate($perPage);
    }


    protected function softSyncTrainings(int $studentId, array $newTrainingIds): void
    {
        $currentIds = StudentTraining::where('student_id', $studentId)
            ->whereNull('deleted_at')
            ->pluck('training_id')->all();

        $toDetach = array_diff($currentIds, $newTrainingIds);
        $toAttachOrRestore = array_diff($newTrainingIds, $currentIds);

        if (!empty($toDetach)) {
            StudentTraining::where('student_id', $studentId)
                ->whereIn('training_id', $toDetach)
                ->delete();
        }

        foreach ($toAttachOrRestore as $tid) {
            $restored = StudentTraining::withTrashed()
                ->where('student_id', $studentId)
                ->where('training_id', $tid)
                ->whereNotNull('deleted_at')
                ->update(['deleted_at' => null]);

            if (!$restored) {
                StudentTraining::create([
                    'student_id'  => $studentId,
                    'training_id' => $tid,
                ]);
            }
        }
    }

    public function attachTrainingsWithRestore(int $studentId, array $trainingIds): void
    {
        foreach ($trainingIds as $tid) {
            $restored = StudentTraining::withTrashed()
                ->where('student_id', $studentId)
                ->where('training_id', $tid)
                ->whereNotNull('deleted_at')
                ->update(['deleted_at' => null]);

            if (!$restored) {
                StudentTraining::create([
                    'student_id'  => $studentId,
                    'training_id' => $tid,
                ]);
            }
        }
    }

    public function softDetachTraining(int $studentId, int $trainingId): void
    {
        StudentTraining::where('student_id', $studentId)
            ->where('training_id', $trainingId)
            ->delete();
    }
}
