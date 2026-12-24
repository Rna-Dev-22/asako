<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Support\Facades\DB;
use Tests\Concerns\CreatesProjectData;
use Tests\TestCase;

/**
 * GET v1/trainings/users/search : connexion obligatoire, résultats limités
 * aux membres des projets de l'utilisateur, sans données sensibles.
 */
class UserSearchTest extends TestCase
{
    use CreatesProjectData;
    use DatabaseTransactions;

    private const URL = '/api/v1/trainings/users/search';

    public function test_la_recherche_demande_une_connexion(): void
    {
        $this->getJson(self::URL.'?query=a')->assertUnauthorized();
    }

    public function test_seuls_les_membres_des_projets_de_l_utilisateur_sont_renvoyes(): void
    {
        $viewer = $this->createUser(['first_name' => 'Zyxwa']);
        $projectId = $this->createProject($viewer);

        $colleague = $this->createUser(['first_name' => 'Zyxwb']);
        $this->addMember($colleague, $projectId);

        $formerMember = $this->createUser(['first_name' => 'Zyxwc']);
        $this->addMember($formerMember, $projectId, now());

        $outsider = $this->createUser(['first_name' => 'Zyxwd']);
        $this->createProject($outsider);

        $response = $this->actingAsJwt($viewer)
            ->getJson(self::URL.'?query=Zyxw')
            ->assertOk();

        $ids = collect($response->json('data'))->pluck('id')->sort()->values()->all();
        $this->assertSame([$viewer->id, $colleague->id], $ids);
    }

    public function test_les_donnees_sensibles_ne_sont_pas_renvoyees(): void
    {
        $viewer = $this->createUser(['first_name' => 'Qwvut']);
        $this->createProject($viewer);
        DB::table('users')->where('id', $viewer->id)->update(['fcm_token' => 'secret-token']);

        $user = $this->actingAsJwt($viewer)
            ->getJson(self::URL.'?query=Qwvut')
            ->assertOk()
            ->json('data.0');

        $this->assertSame(['id', 'first_name', 'last_name', 'mail', 'contact'], array_keys($user));
    }

    public function test_les_jokers_like_sont_echappes(): void
    {
        $viewer = $this->createUser();
        $this->createProject($viewer);

        $this->actingAsJwt($viewer)
            ->getJson(self::URL.'?query=%25')
            ->assertOk()
            ->assertJsonPath('count', 0);
    }

    public function test_une_recherche_vide_est_limitee_a_20_resultats(): void
    {
        $viewer = $this->createUser();
        $projectId = $this->createProject($viewer);
        User::factory()->count(25)->create()->each(fn (User $u) => $this->addMember($u, $projectId));

        $this->actingAsJwt($viewer)
            ->getJson(self::URL)
            ->assertOk()
            ->assertJsonPath('count', 20);
    }
}
