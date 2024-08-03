<?php

namespace App\Services;

use App\Http\Requests\RegisterRequest;
use App\Mail\RegisterMail;
use App\Models\Client;
use App\Repositories\ClientRepository;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;

class ClientService
{
    protected $clientRepository;
    public function __construct(ClientRepository $clientRepository)
    {
        $this->clientRepository = $clientRepository;
    }

    public function getUserById($id)
    {
        // Logique pour obtenir un utilisateur par ID
        return \App\Models\User::find($id);
    }

    public function register($data) : bool {
        $this->clientRepository->create($data);
        Mail::to($data['mail'])->send(new RegisterMail());
        return true;
    }

    public function login($credentials) {

    }
}
