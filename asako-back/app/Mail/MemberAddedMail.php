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
    public $token;
    public $frontendurl;
    /**
     * Create a new message instance.
     *
     * @return void
     */
    public function __construct($sender, $member, $project, $token)
    {
        $this->sender = $sender;
        $this->project = $project;
        $this->member = $member;
        $this->token = $token;
        $this->frontendurl = env('APP_FRONTEND_URL');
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
            'token' => $this->token,
            'base_url' => $this->frontendurl
        ]);
    }
}
