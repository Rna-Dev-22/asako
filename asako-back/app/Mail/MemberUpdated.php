<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;
use App\Models\User;

class MemberUpdated extends Mailable
{
    use Queueable, SerializesModels;
    
    public $user;
    public $changes;
    public $projectName;

    /**
     * Create a new message instance.
     *
     * @param User $user L'utilisateur modifié
     * @param array $changes Les modifications effectuées
     * @param string|null $projectName Le nom du projet (optionnel)
     * @return void
     */
    public function __construct(User $user, array $changes, ?string $projectName = null)
    {
        $this->user = $user;
        $this->changes = $changes;
        $this->projectName = $projectName;
    }

    /**
     * Build the message.
     *
     * @return $this
     */
    public function build()
    {
        return $this->subject("Asa'ko - Modification de votre compte")
            ->view('mails.member_updated')
            ->with([
                'user' => $this->user,
                'changes' => $this->changes,
                'projectName' => $this->projectName,
            ]);
    }
}