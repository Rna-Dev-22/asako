<?php

namespace App\Mail;

use App\Models\VOffersFullInfo;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class OrderAnOfferMail extends Mailable
{
    use Queueable, SerializesModels;
    public $userInfo;
    public $offer;

    /**
     * Create a new message instance.
     *
     * @return void
     */
    public function __construct(array $userInfo, VOffersFullInfo $offer)
    {
        $this->userInfo = $userInfo;
        $this->offer = $offer;
    }

    /**
     * Build the message.
     *
     * @return $this
     */
    public function build()
    {
        return $this->subject('ASAKO - Nouvelle commande')
                    ->view('mails.order');
    }
}
