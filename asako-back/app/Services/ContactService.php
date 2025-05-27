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

    public function getContact(array $contacts): string
    {
        $contacts = is_array($contacts) ? array_filter($contacts) : [$contacts];
        $contacts = array_map(function ($c) {
            return preg_replace('/[^\d+]/', '', $c);
        }, $contacts);
        
        return count($contacts) > 0 ? implode('/ ', $contacts) : 'Non renseigné';
    }
}