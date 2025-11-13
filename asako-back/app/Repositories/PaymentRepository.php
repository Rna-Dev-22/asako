<?php

namespace App\Repositories;

use App\Models\StudentPayment;
use App\Models\Training;
use App\Models\Student;
use Illuminate\Support\Facades\DB;

class PaymentRepository
{
    /**
     *
     * @param array 
     * @return StudentPayment
     */
    public function create(array $data): StudentPayment
    {
        return StudentPayment::create($data);
    }

    public function getPaymentHistory(int $studentId, int $trainingId)
    {
        return StudentPayment::where('student_id', $studentId)
            ->where('training_id', $trainingId)
            ->orderBy('payment_date', 'desc')
            ->get(['id', 'amount', 'payment_date', 'created_at']);
    }

    public function findStudentsByPaymentStatus(int $trainingId, string $status, int $perPage = 10)
    {
        $training = Training::findOrFail($trainingId);

        $students = Student::select(
                'students.id',
                'students.last_name',   
                'students.first_name',  
                'students.email',       
                DB::raw('COALESCE(SUM(student_payments.amount), 0) as total_paid')
            )
            ->leftJoin('student_payments', function ($join) use ($trainingId) {
                $join->on('students.id', '=', 'student_payments.student_id')
                    ->where('student_payments.training_id', '=', $trainingId);
            })
            ->groupBy(
                'students.id',
                'students.last_name',
                'students.first_name',
                'students.email' 
            )
            ->orderBy('last_name');

        if ($status === 'paid') {
            $students->havingRaw('SUM(COALESCE(student_payments.amount, 0)) >= ?', [$training->prix]);
        } elseif ($status === 'unpaid') {
            $students->havingRaw('SUM(COALESCE(student_payments.amount, 0)) = 0');
        } elseif ($status === 'partial') {
            $students->havingRaw('SUM(COALESCE(student_payments.amount, 0)) > 0 AND SUM(COALESCE(student_payments.amount, 0)) < ?', [$training->prix]);
        }
        
        $students = $students->paginate($perPage); 

        return compact('training', 'students');
    }
}