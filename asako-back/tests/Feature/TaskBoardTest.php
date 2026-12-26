<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Support\Facades\DB;
use Tests\Concerns\CreatesProjectData;
use Tests\TestCase;

/**
 * GET v1/projects/{projectId}/tasks : colonnes du Kanban avec leurs cartes,
 * chargées en une seule requête quel que soit le nombre de colonnes.
 */
class TaskBoardTest extends TestCase
{
    use CreatesProjectData;
    use DatabaseTransactions;

    private User $member;

    private int $projectId;

    protected function setUp(): void
    {
        parent::setUp();

        $this->member = $this->createUser();
        $this->projectId = $this->createProject($this->member);
    }

    public function test_les_colonnes_et_cartes_sont_triees_avec_responsables_et_compteurs(): void
    {
        $todo = $this->createColumn('À faire', 2);
        $done = $this->createColumn('Terminé', 1);
        $this->createColumn('Vide', 3);

        $second = $this->createCard($todo, 'Deuxième', 2);
        $first = $this->createCard($todo, 'Première', 1);
        $this->createCard($done, 'Finie', 1);

        DB::table('task_card_responsible_members')->insert([
            'task_card_id' => $first,
            'user_id' => $this->member->id,
            'task_column_id' => $todo,
            'point' => 3,
        ]);
        DB::table('task_card_comments')->insert([
            ['user_id' => $this->member->id, 'comment' => 'a', 'task_card_id' => $first],
            ['user_id' => $this->member->id, 'comment' => 'b', 'task_card_id' => $first],
        ]);

        $columns = $this->actingAsJwt($this->member)
            ->getJson("/api/v1/projects/{$this->projectId}/tasks")
            ->assertOk()
            ->json();

        $this->assertSame(['Terminé', 'À faire', 'Vide'], array_column($columns, 'title'));
        $this->assertSame([], $columns[2]['cards']);

        $todoCards = $columns[1]['cards'];
        $this->assertSame([$first, $second], array_column($todoCards, 'id'));
        $this->assertSame(2, $todoCards[0]['nb_comment']);
        $this->assertSame(0, $todoCards[0]['nb_attachment']);
        $this->assertSame([$this->member->id], array_column($todoCards[0]['responsibles'], 'id'));
        $this->assertSame(3, $todoCards[0]['responsibles'][0]['pivot']['point']);
        $this->assertSame([], $todoCards[1]['responsibles']);
    }

    public function test_les_cartes_sont_chargees_en_une_seule_requete(): void
    {
        foreach (range(1, 5) as $position) {
            $columnId = $this->createColumn("Colonne {$position}", $position);
            $this->createCard($columnId, "Carte {$position}", 1);
        }

        DB::enableQueryLog();
        $this->actingAsJwt($this->member)
            ->getJson("/api/v1/projects/{$this->projectId}/tasks")
            ->assertOk();

        $cardQueries = collect(DB::getQueryLog())
            ->filter(fn ($query) => str_contains($query['query'], 'from `task_cards`'));
        $this->assertCount(1, $cardQueries);
    }

    public function test_deplacer_une_carte_vers_le_bas_dans_sa_colonne(): void
    {
        $column = $this->createColumn('À faire', 1);
        [$a, $b, $c, $d] = $this->createCards($column, 4);

        $updates = $this->moveCard($column, $b, $column, 4);

        $this->assertSame([$a, $c, $d, $b], $this->cardIdsByPosition($column));
        // Décalage des autres cartes + mise à jour de la carte (avant : 3 updates)
        $this->assertSame(2, $updates);
    }

    public function test_deplacer_une_carte_vers_le_haut_dans_sa_colonne(): void
    {
        $column = $this->createColumn('À faire', 1);
        [$a, $b, $c, $d] = $this->createCards($column, 4);

        $this->moveCard($column, $d, $column, 2);

        $this->assertSame([$a, $d, $b, $c], $this->cardIdsByPosition($column));
    }

    public function test_deplacer_une_carte_a_sa_place_ne_change_rien(): void
    {
        $column = $this->createColumn('À faire', 1);
        $cards = $this->createCards($column, 3);

        $updates = $this->moveCard($column, $cards[1], $column, 2);

        $this->assertSame($cards, $this->cardIdsByPosition($column));
        $this->assertSame(0, $updates);
    }

    public function test_deplacer_une_carte_vers_une_autre_colonne(): void
    {
        $from = $this->createColumn('À faire', 1);
        $to = $this->createColumn('Terminé', 2);
        [$a, $b, $c] = $this->createCards($from, 3);
        [$x, $y] = $this->createCards($to, 2);

        $this->moveCard($from, $b, $to, 2);

        $this->assertSame([$a, $c], $this->cardIdsByPosition($from));
        $this->assertSame([$x, $b, $y], $this->cardIdsByPosition($to));
    }

    /**
     * Déplace une carte et renvoie le nombre de requêtes UPDATE sur task_cards.
     */
    private function moveCard(int $columnId, int $cardId, int $targetColumnId, int $position): int
    {
        DB::flushQueryLog();
        DB::enableQueryLog();
        $this->actingAsJwt($this->member)
            ->putJson("/api/v1/projects/{$this->projectId}/task-columns/{$columnId}/task-cards/{$cardId}/move", [
                'column' => $targetColumnId,
                'position' => $position,
            ])
            ->assertNoContent();
        $updates = collect(DB::getQueryLog())
            ->filter(fn ($query) => stripos($query['query'], 'update `task_cards`') === 0
                || stripos($query['query'], 'UPDATE task_cards') === 0)
            ->count();
        DB::disableQueryLog();

        return $updates;
    }

    /** @return int[] */
    private function createCards(int $columnId, int $count): array
    {
        return array_map(fn ($position) => $this->createCard($columnId, "Carte {$position}", $position), range(1, $count));
    }

    /** @return int[] */
    private function cardIdsByPosition(int $columnId): array
    {
        $rows = DB::table('task_cards')->where('task_column_id', $columnId)->orderBy('position')->get(['id', 'position']);
        $this->assertSame(range(1, $rows->count()), $rows->pluck('position')->map(fn ($p) => (int) $p)->all(), 'positions continues');

        return $rows->pluck('id')->all();
    }

    private function createColumn(string $title, int $position): int
    {
        return DB::table('task_columns')->insertGetId([
            'project_id' => $this->projectId,
            'title' => $title,
            'position' => $position,
        ]);
    }

    private function createCard(int $columnId, string $name, int $position): int
    {
        return DB::table('task_cards')->insertGetId([
            'task_column_id' => $columnId,
            'name' => $name,
            'position' => $position,
            'description' => '',
        ]);
    }
}
