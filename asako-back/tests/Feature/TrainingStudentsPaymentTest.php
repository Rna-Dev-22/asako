<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Support\Facades\DB;
use Tests\Concerns\CreatesProjectData;
use Tests\TestCase;

/**
 * GET v1/trainings/{id}/with-students : étudiants d'une formation avec le total payé et la date du dernier paiement,
 * chargés en une seule requête de paiements quel que soit le nombre d'étudiants.
 */
class TrainingStudentsPaymentTest extends TestCase
{
    use CreatesProjectData;
    use DatabaseTransactions;

    private User $owner;

    private int $projectId;

    private int $trainingId;

    protected function setUp(): void
    {
        parent::setUp();

        $this->owner = $this->createUser();
        $this->projectId = $this->createProject($this->owner);
        $this->trainingId = $this->createTraining();
    }

    public function test_le_total_paye_et_le_dernier_paiement_sont_calcules_par_etudiant(): void
    {
        $payer = $this->createStudent('Andria');
        $other = $this->createStudent('Bema');
        $none = $this->createStudent('Crispin');
        $otherTrainingId = $this->createTraining();

        $this->createPayment($payer, $this->trainingId, 100, '2026-01-10');
        $this->createPayment($payer, $this->trainingId, 50.5, '2026-03-02');
        $this->createPayment($other, $this->trainingId, 30, '2026-02-01');
        // Paiement d'une autre formation : ne doit pas être compté
        $this->createPayment($other, $otherTrainingId, 999, '2026-06-01');

        $students = collect($this->getStudents()['students']['data'])->keyBy('id');

        $this->assertCount(3, $students);
        $this->assertEquals(150.5, $students[$payer]['total_paid_amount']);
        $this->assertSame('2026-03-02', $students[$payer]['last_payment_date']);
        $this->assertEquals(30, $students[$other]['total_paid_amount']);
        $this->assertSame('2026-02-01', $students[$other]['last_payment_date']);
        $this->assertEquals(0, $students[$none]['total_paid_amount']);
        $this->assertNull($students[$none]['last_payment_date']);
        $this->assertArrayNotHasKey('training_price', $students[$none]);
    }

    public function test_les_paiements_sont_charges_en_une_seule_requete(): void
    {
        foreach (range(1, 5) as $i) {
            $studentId = $this->createStudent("Etudiant {$i}");
            $this->createPayment($studentId, $this->trainingId, 10 * $i, '2026-01-0'.$i);
        }

        DB::flushQueryLog();
        DB::enableQueryLog();
        $this->getStudents();
        $paymentQueries = collect(DB::getQueryLog())
            ->filter(fn ($query) => str_contains($query['query'], 'from `student_payments`'));
        DB::disableQueryLog();

        // L'ancienne version en faisait 2 par étudiant (10 ici)
        $this->assertCount(1, $paymentQueries);
    }

    private function getStudents(): array
    {
        return $this->actingAsJwt($this->owner)
            ->getJson("/api/v1/trainings/{$this->trainingId}/with-students?per_page=100")
            ->assertOk()
            ->json();
    }

    private function createTraining(): int
    {
        $typeId = DB::table('training_types')->insertGetId(['nom_type' => 'Type de test']);

        return DB::table('training')->insertGetId([
            'project_id' => $this->projectId,
            'nom' => 'Formation de test',
            'description' => 'Description',
            'duree_seance' => '2h',
            'duree_formation' => '3 mois',
            'training_type_id' => $typeId,
        ]);
    }

    private function createStudent(string $lastName): int
    {
        $studentId = DB::table('students')->insertGetId([
            'project_id' => $this->projectId,
            'last_name' => $lastName,
            'first_name' => 'Jean',
            'birth_date' => '2000-01-01',
        ]);
        DB::table('student_training')->insert([
            'student_id' => $studentId,
            'training_id' => $this->trainingId,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return $studentId;
    }

    private function createPayment(int $studentId, int $trainingId, float $amount, string $date): void
    {
        DB::table('student_payments')->insert([
            'student_id' => $studentId,
            'training_id' => $trainingId,
            'amount' => $amount,
            'payment_date' => $date.' 09:30:00',
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }
}
