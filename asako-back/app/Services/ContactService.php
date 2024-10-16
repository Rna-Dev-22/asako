<?php

namespace App\Services;

use App\Mail\ContactMail;
use Illuminate\Support\Facades\Mail;

class ContactService
{

    public function sendQuestion($mail, $question) {
        $adminMail = env('ADMIN_MAIL');
        Mail::to($adminMail)->send(new ContactMail($mail, $question));
    }

}