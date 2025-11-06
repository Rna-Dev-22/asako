<?php

namespace App\Repositories;

use App\Models\FacebookMessage;

class FacebookMessageRepository
{
    protected $model;

    public function __construct(FacebookMessage $model)
    {
        $this->model = $model;
    }

    /**
     * Créer un nouveau message
     */
    public function create(array $data)
    {
        return $this->model->create($data);
    }

    /**
     * Récupérer les messages d'une page
     */
    public function getByPage(int $facebookPageId)
    {
        return $this->model->where('facebook_page_id', $facebookPageId)
                           ->orderBy('created_at', 'desc')
                           ->get();
    }

    /**
     * Récupérer les messages non lus
     */
    public function getUnreadByPage(int $facebookPageId)
    {
        return $this->model->where('facebook_page_id', $facebookPageId)
                           ->where('read', false)
                           ->orderBy('created_at', 'desc')
                           ->get();
    }

    /**
     * Marquer message comme lu
     */
    public function markAsRead(FacebookMessage $message)
    {
        $message->read = true;
        $message->save();
        return $message;
    }
}
