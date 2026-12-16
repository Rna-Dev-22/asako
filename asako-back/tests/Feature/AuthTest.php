<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\DatabaseTransactions;
use Tests\Concerns\CreatesProjectData;
use Tests\TestCase;

/**
 * Connexion des utilisateurs de l'application (JWT, routes v1/auth).
 */
class AuthTest extends TestCase
{
    use CreatesProjectData;
    use DatabaseTransactions;

    public function test_la_connexion_avec_les_bons_identifiants_renvoie_un_token(): void
    {
        $user = $this->createUser();

        $this->postJson('/api/v1/auth/login', ['mail' => $user->mail, 'password' => 'password'])
            ->assertOk()
            ->assertJsonStructure(['access_token', 'token_type', 'expires_in'])
            ->assertJsonPath('token_type', 'bearer');
    }

    public function test_un_mauvais_mot_de_passe_est_refuse(): void
    {
        $user = $this->createUser();

        $this->postJson('/api/v1/auth/login', ['mail' => $user->mail, 'password' => 'mauvais'])
            ->assertStatus(401)
            ->assertJsonMissing(['access_token']);
    }

    public function test_un_mail_inconnu_est_signale(): void
    {
        // Le front affiche ce message pour proposer l'inscription (statut 402).
        $this->postJson('/api/v1/auth/login', ['mail' => 'inconnu@ex.test', 'password' => 'password'])
            ->assertStatus(402);
    }

    public function test_un_client_du_catalogue_ne_peut_pas_se_connecter_a_l_espace_admin(): void
    {
        $customer = $this->createUser(['role' => 'customer']);

        $response = $this->postJson('/api/v1/auth/login', ['mail' => $customer->mail, 'password' => 'password']);

        $response->assertStatus(403);
        $this->assertArrayNotHasKey('access_token', $response->json());
    }

    public function test_me_renvoie_l_utilisateur_connecte(): void
    {
        $user = $this->createUser();

        $this->actingAsJwt($user)
            ->getJson('/api/v1/auth/me')
            ->assertOk()
            ->assertJsonPath('id', $user->id)
            ->assertJsonPath('mail', $user->mail);
    }

    public function test_me_sans_token_est_refuse(): void
    {
        $this->getJson('/api/v1/auth/me')->assertStatus(401);
    }

    public function test_le_mot_de_passe_n_est_jamais_renvoye(): void
    {
        $response = $this->actingAsJwt($this->createUser())
            ->getJson('/api/v1/auth/me')
            ->assertOk();

        $this->assertArrayNotHasKey('password', $response->json());
    }

    public function test_refresh_donne_un_nouveau_token_utilisable(): void
    {
        // Utilisé par le front (config/axiosConfig.js) quand une requête reçoit un 401.
        $user = $this->createUser();

        $newToken = $this->actingAsJwt($user)
            ->postJson('/api/v1/auth/refresh')
            ->assertOk()
            ->json('access_token');

        $this->assertNotEmpty($newToken);

        $this->forgetJwtState();
        $this->withHeader('Authorization', "Bearer {$newToken}")
            ->getJson('/api/v1/auth/me')
            ->assertOk()
            ->assertJsonPath('id', $user->id);
    }

    /**
     * Dans un test, l'application est partagée entre les requêtes : on oublie le
     * token et l'utilisateur gardés en mémoire, comme pour une nouvelle requête HTTP.
     */
    private function forgetJwtState(): void
    {
        $this->app['tymon.jwt']->unsetToken();
        $this->app['auth']->forgetGuards();
    }
}
