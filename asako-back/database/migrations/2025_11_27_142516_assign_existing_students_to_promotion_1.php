<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        $trainings = DB::table('training')->get();

        foreach ($trainings as $training) {

            $promotionId = DB::table('promotions')
                ->where('training_id', $training->id)
                ->where('nom', 'Promotion 1')
                ->value('id');

            if (!$promotionId) {
                $promotionId = DB::table('promotions')->insertGetId([
                    'training_id' => $training->id,
                    'nom'        => 'Promotion 1',
                    'created_at' => now(),
                    'updated_at' => now(),
                    'deleted_at' => null,
                ]);
            } else {
                DB::table('promotions')
                    ->where('id', $promotionId)
                    ->update(['deleted_at' => null]);
            }

            $students = DB::table('student_training')
                ->where('training_id', $training->id)
                ->pluck('student_id');

            foreach ($students as $studentId) {
                DB::statement("
                    INSERT IGNORE INTO promotion_student (promotion_id, student_id, created_at, updated_at)
                    VALUES ($promotionId, $studentId, NOW(), NOW())
                ");
            }
        }
    }

    public function down(): void
    {
        $promotions = DB::table('promotions')
            ->where('nom', 'Promotion 1')
            ->get();

        foreach ($promotions as $promo) {
            DB::table('promotion_student')
                ->where('promotion_id', $promo->id)
                ->delete();

            DB::table('promotions')
                ->where('id', $promo->id)
                ->delete();
        }
    }
};
