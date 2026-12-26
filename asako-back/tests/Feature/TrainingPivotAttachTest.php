<?php

namespace Tests\Feature;

use App\Models\User;
use App\Repositories\StudentRepository;
use App\Repositories\TrainingRepository;
use App\Repositories\UserRepository;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Support\Facades\DB;
use Tests\Concerns\CreatesProjectData;
use Tests\TestCase;

/**
 * Rattachement étudiants / formateurs ↔ formations (pivots à suppression douce) :
 * ligne active conservée, ligne supprimée restaurée, ligne absente créée, en un nombre fixe de requêtes.
 */
class TrainingPivotAttachTest extends TestCase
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

    public function test_les_etudiants_actifs_sont_conserves_les_supprimes_restaures_et_les_nouveaux_crees(): void
    {
        [$active, $deleted, $new] = [$this->createStudent(), $this->createStudent(), $this->createStudent()];
        $this->insertPivot('student_training', 'student_id', $active, '2020-01-01 00:00:00');
        $this->insertPivot('student_training', 'student_id', $deleted, '2020-01-01 00:00:00', '2021-01-01 00:00:00');

        // Ids en double et en chaîne, comme ils peuvent arriver d'une requête
        app(TrainingRepository::class)->attachManyStudentsWithRestore(
            $this->trainingId,
            [$active, (string) $deleted, $new, $new]
        );

        $rows = DB::table('student_training')->where('training_id', $this->trainingId)->get()->keyBy('student_id');

        $this->assertCount(3, $rows);
        $this->assertNull($rows[$active]->deleted_at);
        $this->assertSame('2020-01-01 00:00:00', $rows[$active]->created_at, 'la ligne active ne doit pas être touchée');
        $this->assertNull($rows[$deleted]->deleted_at);
        $this->assertNull($rows[$new]->deleted_at);
        $this->assertNotNull($rows[$new]->created_at);
        $this->assertNotNull($rows[$new]->updated_at);
    }

    public function test_le_nombre_de_requetes_ne_depend_pas_du_nombre_d_etudiants(): void
    {
        $studentIds = [];
        for ($i = 0; $i < 30; $i++) {
            $studentIds[] = $this->createStudent();
        }
        foreach (array_slice($studentIds, 0, 10) as $id) {
            $this->insertPivot('student_training', 'student_id', $id, '2020-01-01 00:00:00', '2021-01-01 00:00:00');
        }

        DB::flushQueryLog();
        DB::enableQueryLog();
        app(TrainingRepository::class)->attachManyStudentsWithRestore($this->trainingId, $studentIds);
        $queries = count(DB::getQueryLog());
        DB::disableQueryLog();

        // lecture + restauration + insertion (l'ancienne version en faisait jusqu'à 3 par étudiant)
        $this->assertSame(3, $queries);
        $this->assertSame(30, DB::table('student_training')
            ->where('training_id', $this->trainingId)->whereNull('deleted_at')->count());
    }

    public function test_la_synchronisation_des_etudiants_detache_restaure_et_cree(): void
    {
        [$kept, $removed, $restored, $new] = [
            $this->createStudent(), $this->createStudent(), $this->createStudent(), $this->createStudent(),
        ];
        $this->insertPivot('student_training', 'student_id', $kept, '2020-01-01 00:00:00');
        $this->insertPivot('student_training', 'student_id', $removed, '2020-01-01 00:00:00');
        $this->insertPivot('student_training', 'student_id', $restored, '2020-01-01 00:00:00', '2021-01-01 00:00:00');

        app(TrainingRepository::class)->softSyncStudents($this->trainingId, [$kept, $restored, $new]);

        $active = DB::table('student_training')
            ->where('training_id', $this->trainingId)->whereNull('deleted_at')->pluck('student_id')->sort()->values()->all();
        $expected = collect([$kept, $restored, $new])->sort()->values()->all();

        $this->assertSame($expected, $active);
        $this->assertDatabaseHas('student_training', ['student_id' => $removed, 'training_id' => $this->trainingId]);
        $this->assertNotNull(DB::table('student_training')->where('student_id', $removed)->value('deleted_at'));
    }

    public function test_rattacher_un_etudiant_a_une_formation_deja_active_ne_plante_plus(): void
    {
        // Avant : la restauration ne trouvait rien et create() violait la clé primaire (erreur 500)
        $studentId = $this->createStudent();
        $this->insertPivot('student_training', 'student_id', $studentId, '2020-01-01 00:00:00');
        $otherTrainingId = $this->createTraining();

        app(StudentRepository::class)->attachTrainingsWithRestore($studentId, [$this->trainingId, $otherTrainingId]);

        $this->assertSame(2, DB::table('student_training')
            ->where('student_id', $studentId)->whereNull('deleted_at')->count());
    }

    public function test_la_synchronisation_des_formations_d_un_formateur(): void
    {
        $trainer = $this->createUser();
        $removedTrainingId = $this->createTraining();
        $restoredTrainingId = $this->createTraining();
        $newTrainingId = $this->createTraining();
        $this->insertPivot('trainer_training', 'user_id', $trainer->id, '2020-01-01 00:00:00', null, $removedTrainingId);
        $this->insertPivot('trainer_training', 'user_id', $trainer->id, '2020-01-01 00:00:00', '2021-01-01 00:00:00', $restoredTrainingId);

        app(UserRepository::class)->softSyncTrainingsForTrainer($trainer->id, [$restoredTrainingId, $newTrainingId]);

        $active = DB::table('trainer_training')
            ->where('user_id', $trainer->id)->whereNull('deleted_at')->pluck('training_id')->sort()->values()->all();
        $expected = collect([$restoredTrainingId, $newTrainingId])->sort()->values()->all();

        $this->assertSame($expected, $active);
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

    private function createStudent(): int
    {
        return DB::table('students')->insertGetId([
            'project_id' => $this->projectId,
            'last_name' => 'Rakoto',
            'first_name' => 'Jean',
            'birth_date' => '2000-01-01',
        ]);
    }

    private function insertPivot(
        string $table,
        string $ownerColumn,
        int $ownerId,
        string $createdAt,
        ?string $deletedAt = null,
        ?int $trainingId = null
    ): void {
        DB::table($table)->insert([
            $ownerColumn => $ownerId,
            'training_id' => $trainingId ?? $this->trainingId,
            'created_at' => $createdAt,
            'updated_at' => $createdAt,
            'deleted_at' => $deletedAt,
        ]);
    }
}
