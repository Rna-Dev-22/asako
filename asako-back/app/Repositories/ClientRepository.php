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

    public function all()
    {
        return $this->model->all();
    }

    public function find($id)
    {
        return $this->model->find($id);
    }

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

    public function update($id, array $data)
    {
        $client = $this->find($id);
        $client->update($data);
        return $client;
    }

    public function delete($id)
    {
        $client = $this->find($id);
        return $client->delete();
    }

    public function findByMail($mail)
    {
        $client = $this->model->where(['mail' => $mail])->first();
        return $client;
    }
}
