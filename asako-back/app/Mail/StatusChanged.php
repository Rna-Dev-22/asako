<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;
use App\Models\User; 

class StatusChanged extends Mailable
{
    use Queueable, SerializesModels;
    public $user;
    public $newStatus;

    /**
     * Create a new message instance.
     *
     * @return void
     */
    public function __construct(User $user, int $newStatus)
    {
    $this->user = $user;
    $this->newStatus = $newStatus;
    }

    /**
     * Build the message.
     *
     * @return $this
     */
    public function build()
    {
    return $this->subject('Changement de statut')
                ->view('mails.status_changed')
                ->with([
                    'user' => $this->user,
                    'newStatus' => $this->newStatus,
                ]);
    }
}
