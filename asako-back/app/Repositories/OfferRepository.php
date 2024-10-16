<?php

namespace App\Repositories;

use App\Models\Offer;
use App\Models\VOffersFullInfo;
use Illuminate\Database\Eloquent\Collection;

class OfferRepository
{
    protected $model;
    protected $vOffersFullInfo;

    public function __construct(Offer $model, VOffersFullInfo $vOffersFullInfo)
    {
        $this->model = $model;
        $this->vOffersFullInfo = $vOffersFullInfo;
    }

    public function findAllOfferDetailled() : Collection {
        return $this->vOffersFullInfo->all();
    }

    public function findOfferDetailledById($offerId) : VOffersFullInfo {
        return $this->vOffersFullInfo->find($offerId);
    }
}