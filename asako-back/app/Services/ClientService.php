<?php

namespace App\Services;

use App\Mail\RegisterMail;
use App\Models\Client;
use App\Repositories\ClientRepository;
use Illuminate\Support\Facades\Mail;

class ClientService
{
    protected $clientRepository;
    public function __construct(ClientRepository $clientRepository)
    {
        $this->clientRepository = $clientRepository;
    }

    public function getClientById($id)
    {
        return Client::find($id);
    }

    /**
     * Enregistre le nouveau client dans la base de donnée.
     *
     * @params array $data les informations du nouveau client.
     * @returns bool Retourne True si le client a bien été enregistré
     */
    public function register(array $data) : bool {
        $this->clientRepository->create($data);
        Mail::to($data['mail'])->send(new RegisterMail());
        return true;
    }

}
