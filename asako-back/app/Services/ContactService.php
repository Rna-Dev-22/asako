<?php

namespace App\Services;

use App\Mail\ContactMail;
use Illuminate\Support\Facades\Mail;

class ContactService
{

    public function sendQuestion($mail, $question) {
        $adminMail = 'rnadev@yopmail.com';
        Mail::to($adminMail)->send(new ContactMail($mail, $question));
    }

}