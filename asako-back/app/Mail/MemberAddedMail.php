<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class MemberAddedMail extends Mailable
{
    use Queueable, SerializesModels;

    public $sender;
    public $member;
    public $project;
    public $token;
    public $frontendurl;
    public $roles;
    public $contact;
    public $profilName;
    public $resetLink;
    /**
     * Create a new message instance.
     *
     * @return void
     */
    public function __construct($sender, $member, $project, $token, $roles, $contact, $profilName, $resetLink)
    {
        $this->sender = $sender;
        $this->project = $project;
        $this->member = $member;
        $this->token = $token;
        $this->frontendurl = env('APP_FRONTEND_URL');
        $this->roles = $roles;
        $this->contact = $contact;
        $this->profilName = $profilName;
        $this->resetLink = $resetLink;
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
                'member' => $this->member,
                'project' => $this->project,
                'token' => $this->token,
                'base_url' => $this->frontendurl,
                'roles' => $this->roles,
                'contact' => $this->contact,
                'profilName' => $this->profilName,
                'resetLink' => $this->resetLink,
            ]);
    }
}
