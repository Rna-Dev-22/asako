<?php

namespace App\Repositories;

use App\Models\Client;
use Illuminate\Support\Facades\Hash;

class ClientRepository
{
    protected $model;

    public function __construct(Client $model)
    {
        $this->model = $model;
    }

    /**
     * Enregistre un nouveau client dans la base de données
     *
     * @params array $data les informations du nouveau client
     */
    public function create(array $data)
    {
        $data['password'] = Hash::make($data['password']);
        $phones = [
            "main" => $data['primary_phone'],
            "secondary" => $data['secondary_phone']
        ];
        $data['phones'] = json_encode($phones);
        return $this->model->create($data);
    }

    /**
     * Recherche un client ayant par rapport à son mail
     *
     * @params string $mail le mail de la personne à rechercher
     */
    public function findByMail(string $mail)
    {
        $client = $this->model->where(['mail' => $mail])->first();
        return $client;
    }
        /**
     * findById Récupère un client par son ID
     *
     * @param int $clientId
     * @return Client|null
     */
    public function findById(int $clientId): ?Client
    {
        return $this->model->find($clientId);
    }

}
