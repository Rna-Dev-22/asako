<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;
use Tymon\JWTAuth\Claims\Subject;

class MemberAddedMail extends Mailable
{
    use Queueable, SerializesModels;

    public $sender;
    public $member;
    public $project;
    /**
     * Create a new message instance.
     *
     * @return void
     */
    public function __construct($sender, $member, $project)
    {
        $this->sender = $sender;
        $this->project = $project;
        $this->member = $member;
    }

    /**
     * Build the message.
     *
     * @return $this
     */
    public function build()
    {
        return $this
        ->view('mails.member-added')
        ->subject("Ajout dans le projet " . $this->project->name)
        ->with([
            'sender' => $this->sender,
            'member' => $this->member,
            'project' => $this->project,
        ]);
    }
}
