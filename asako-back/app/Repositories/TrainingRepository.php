<?php

namespace App\Repositories;

use App\Models\Training;
use App\Models\TrainingType;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Carbon;

class TrainingRepository
{
    public function getAllTrainings()
    {
        return Training::with('training_type')->get();
    }

    public function getPaginated($perPage = 10)
    {
        return Training::with('training_type')
            ->orderByDesc('created_at')
            ->paginate($perPage);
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
        $training = Training::create($data);
        return $training->load('training_type');
    }


    public function find(int $id): Training
    {
        return Training::with('training_type')->findOrFail($id);
    }

    public function update(int $id, array $data): Training
    {
        $training = Training::findOrFail($id);
        $training->update($data);
        return $training;
    }

    public function delete(int $id): bool
    {
        $training = Training::findOrFail($id);
        return $training->delete();
    }

    public function restore(int $id): Training
    {
        $training = Training::withTrashed()->findOrFail($id);
        $training->restore();
        return $training;
    }

    public function forceDelete(int $id): bool
    {
        $training = Training::withTrashed()->findOrFail($id);
        return $training->forceDelete();
    }

    public function getFilteredPaginated(array $filters, $perPage = 10)
    {
        $query = Training::with('training_type');

        if (!empty($filters['nom'])) {
            $query->where(function($q) use ($filters) {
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

        return $query->orderByDesc('created_at')->paginate($perPage);
    }

}
