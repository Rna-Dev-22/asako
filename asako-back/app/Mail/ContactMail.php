<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class ContactMail extends Mailable
{
    use Queueable, SerializesModels;

    public $adminMail = 'rnadev@yopmail.com';
    public $mail;
    public $question;

    /**
     * Create a new message instance.
     *
     * @return void
     */
    public function __construct($mail, $question)
    {
        $this->mail = $mail;
        $this->question = $question;
    }

    /**
     * Build the message.
     *
     * @return $this
     */
    public function build()
    {
        return $this->subject("Mail de contact pour ASAKO")
                    ->view('mails.contact');
    }
}
