<?php

namespace App\Repositories;

use App\Models\FacebookPage;

class FacebookPageRepository
{
    public function store(array $data)
    {
        return FacebookPage::create($data);
    }

    public function getByUser(int $userId)
    {
        return FacebookPage::where('user_id', $userId)->first();
    }

    public function deleteByUser(int $userId)
    {
        return FacebookPage::where('user_id', $userId)->delete();
    }
    
    public function updateOrCreate(int $userId, array $data)
    {
        return FacebookPage::updateOrCreate(
            ['user_id' => $userId],
            $data
        );
    }
}
