<?php

namespace App\Services;

use App\Mail\RegisterMail;
use App\Models\Client;
use App\Models\User;
use App\Repositories\UserRepository;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\Mail;

class UserService
{
    protected $userRepository;
    public function __construct(UserRepository $userRepository)
    {
        $this->userRepository = $userRepository;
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
    public function register(array $data) : User {
        $user = $this->userRepository->create($data);
        Mail::to($data['mail'])->send(new RegisterMail());
        return $user;
    }

    public function registerFromAddingMemberToProject(array $member) : User {
        try {
            return $this->userRepository->create($member);
        } catch (\App\Exceptions\UserExistException $e) {
            return $this->userRepository->findByMail($member['mail']);
        }
    }

    public function getMembersByProject(int $projectId) : Collection {
        return $this->userRepository->findByProject($projectId);
    }

    public function updateMember(array $member, int $memberId) : void {
        $this->userRepository->update($member, $memberId);
    }

}
