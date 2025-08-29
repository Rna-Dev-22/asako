<?php

namespace App\Repositories;

use App\Models\Student;

class StudentRepository
{
    public const DEFAULT_PER_PAGE = 20;

    public function create(array $data)
    {
        return Student::create($data);
    }

    public function all($projectId)
    {
        return Student::where('project_id', $projectId)->get();
    }

    public function find($id)
    {
        return Student::find($id);
    }

    public function update($id, array $data)
    {
        $student = Student::findOrFail($id);
        $student->update($data);
        return $student;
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
            $query->where(function ($q) use ($filters) {
                $q->where('first_name', 'like', '%' . $filters['nom_prenom'] . '%')
                  ->orWhere('last_name', 'like', '%' . $filters['nom_prenom'] . '%');
            });
        }

        if (!empty($filters['facebook'])) {
            $query->where(function ($q) use ($filters) {
                $q->where('facebook_name', 'like', '%' . $filters['facebook'] . '%')
                  ->orWhere('facebook_link', 'like', '%' . $filters['facebook'] . '%');
            });
        }

        if (!empty($filters['email'])) {
            $query->where('email', 'like', '%' . $filters['email'] . '%');
        }

        return $query
            ->orderBy('last_name', 'asc')
            ->orderBy('first_name', 'asc')
            ->paginate($perPage);
    }
}
