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

    public function getPaymentHistory(int $studentId, int $trainingId, int $promotionId)
    {
        return StudentPayment::where('student_id', $studentId)
            ->where('training_id', $trainingId)
            ->where('promotion_id', $promotionId) 
            ->with(['recordedBy' => function ($query) {
                $query->select('id', 'first_name', 'last_name');
            }]) 
            
            ->orderBy('payment_date', 'desc')
            ->get([
                'id',
                'amount',
                'payment_date',
                'created_at',
                'payment_method',
                'payment_note',
                'recorded_by'
            ])

            ->map(function ($payment) {
                $name = $payment->recordedBy 
                    ? $payment->recordedBy->first_name . ' ' . $payment->recordedBy->last_name 
                    : 'Utilisateur inconnu';

                $payment->recorded_by_name = $name;
                unset($payment->recordedBy);               
                return $payment;
            });
    }

    public function getTotalPaid(int $studentId, int $trainingId, int $promotionId): float
    {
        return StudentPayment::where('student_id', $studentId)
            ->where('training_id', $trainingId)
            ->where('promotion_id', $promotionId)
            ->sum('amount');
    }

    public function findStudentsByPaymentStatus(int $trainingId, int $promotionId, string $status, int $perPage = 10)
    {
        $training = Training::findOrFail($promotionId);

        $students = Student::select(
                'students.id',
                'students.last_name',   
                'students.first_name',  
                'students.email',       
                DB::raw('COALESCE(SUM(student_payments.amount), 0) as total_paid')
            )
            ->leftJoin('student_payments', function ($join) use ($trainingId, $promotionId) {
                $join->on('students.id', '=', 'student_payments.student_id')
                    ->where('student_payments.training_id', '=', $trainingId)
                    ->where('student_payments.promotion_id', '=', $promotionId);
            })
            ->groupBy(
                'students.id',
                'students.last_name',
                'students.first_name',
                'students.email' 
            )
            ->orderBy('last_name');

        if ($status === 'paid') {
            $students->havingRaw('SUM(COALESCE(student_payments.amount, 0)) >= ?', [$promotionPrice]);
        } elseif ($status === 'unpaid') {
            $students->havingRaw('SUM(COALESCE(student_payments.amount, 0)) = 0');
        } elseif ($status === 'partial') {
            $students->havingRaw('SUM(COALESCE(student_payments.amount, 0)) > 0 AND SUM(COALESCE(student_payments.amount, 0)) < ?', [$training->prix]);
        }

        $students = $students->paginate($perPage);

        return compact('training', 'students');
    }
    

	public function findPaymentById(int $id): StudentPayment
	{
		return StudentPayment::findOrFail($id);
	}

	public function update(StudentPayment $payment, array $data): StudentPayment
	{
		$payment->update($data);

		return $payment->refresh();
	}
}
