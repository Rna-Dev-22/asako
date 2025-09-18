<?php

namespace App\Services;

use App\Repositories\StudentRepository;
use App\Models\Student;

class StudentService
{
    protected StudentRepository $studentRepository;

    public function __construct(StudentRepository $studentRepository)
    {
        $this->studentRepository = $studentRepository;
    }

    public function createStudent(array $data)
    {
        return $this->studentRepository->create($data);
    }

    public function getAllStudents($projectId)
    {
        return $this->studentRepository->all($projectId);
    }

    public function getStudentById($id)
    {
        return $this->studentRepository->find($id);
    }

    public function updateStudent($id, array $data)
    {
        return $this->studentRepository->update($id, $data);
    }

    public function deleteStudent($id)
    {
        return $this->studentRepository->delete($id);
    }

    public function getStudentsPaginated($perPage = StudentRepository::DEFAULT_PER_PAGE, $filters = [])
    {
        if (empty($filters['project_id'])) {
            throw new \InvalidArgumentException('Le project_id est requis pour paginer les étudiants.');
        }
        return $this->studentRepository->getPaginated($perPage, $filters);
    }

    public function attachTrainingsWithRestore(int $studentId, array $trainingIds): void
    {
        $this->studentRepository->attachTrainingsWithRestore($studentId, $trainingIds);
    }

    public function softDetachTraining(int $studentId, int $trainingId): void
    {
        $this->studentRepository->softDetachTraining($studentId, $trainingId);
    }
}
