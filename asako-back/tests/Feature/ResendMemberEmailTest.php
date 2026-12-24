<?php

namespace Tests\Feature;

use App\Mail\MemberAddedMail;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Tests\Concerns\CreatesProjectData;
use Tests\TestCase;

/**
 * POST v1/projects/{projectId}/members/{memberId}/resend-email : le mail renvoyé indique le profil
 * du membre dans ce projet (avant : toujours « Poste inconnu », users n'ayant pas de colonne profil_id).
 */
class ResendMemberEmailTest extends TestCase
{
    use CreatesProjectData;
    use DatabaseTransactions;

    public function test_le_mail_renvoye_indique_le_profil_du_membre_dans_le_projet(): void
    {
        Mail::fake();
        $owner = $this->createUser();
        $projectId = $this->createProject($owner);
        $member = $this->createUser();
        $this->addMember($member, $projectId);

        $profilId = DB::table('profils')->insertGetId(['name' => 'Comptable test']);
        DB::table('project_user_profils')->insert([
            'user_id' => $member->id,
            'project_id' => $projectId,
            'profil_id' => $profilId,
        ]);

        $this->actingAsJwt($owner)
            ->postJson("/api/v1/projects/{$projectId}/members/{$member->id}/resend-email")
            ->assertOk();

        Mail::assertSent(MemberAddedMail::class, fn (MemberAddedMail $mail) => $mail->profilName === 'Comptable test');
    }
}
