<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\DatabaseTransactions;
use Tests\Concerns\CreatesProjectData;
use Tests\TestCase;

/**
 * Jeton FCM de l'appareil (PUT api/v1/update-device-token), envoyé par le mobile.
 */
class DeviceTokenTest extends TestCase
{
    use CreatesProjectData;
    use DatabaseTransactions;

    private const URL = '/api/v1/update-device-token';

    public function test_le_jeton_est_enregistre_pour_l_utilisateur_connecte(): void
    {
        $user = $this->createUser();

        $this->actingAsJwt($user)
            ->putJson(self::URL, ['token' => 'jeton-fcm'])
            ->assertOk();

        $this->assertDatabaseHas('users', ['id' => $user->id, 'fcm_token' => 'jeton-fcm']);
    }

    public function test_il_faut_etre_connecte(): void
    {
        $this->putJson(self::URL, ['token' => 'jeton-fcm'])->assertUnauthorized();
    }

    public function test_le_jeton_est_obligatoire(): void
    {
        $this->actingAsJwt($this->createUser())
            ->putJson(self::URL, [])
            ->assertStatus(422)
            ->assertJsonValidationErrors('token');
    }
}
