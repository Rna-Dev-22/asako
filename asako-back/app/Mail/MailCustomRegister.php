<?php

namespace App\Mail;


use App\Models\UserCustom;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class MailCustomRegister extends Mailable
{
    use Queueable, SerializesModels;
    public $userInfo; 
    public $profileUrl;

    /**
     * Create a new message instance.
     *
     * @return void
     */
    public function __construct($user)
    {
        $this->userInfo = $user;
        $baseUrl = env('APP_FRONTEND_URL');
        $profileRoute = '/catalogue-profil';
        $this->profileUrl = $baseUrl . $profileRoute . '?token=' . $user->custom_token; 
    }
    

    /**
     * Build the message.
     *
     * @return $this
     */
    public function build()
    {
        return $this->subject("Asa'ko - Compte Créé")
                    ->view('mails.registerCustom');
    }
}
