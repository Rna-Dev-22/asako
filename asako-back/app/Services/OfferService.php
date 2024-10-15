<?php

namespace App\Services;

use App\Mail\OrderAnOfferMail;
use App\Models\VOffersFullInfo;
use App\Repositories\OfferRepository;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\Mail;

class OfferService
{
    protected $offerRepository;

    public function __construct(OfferRepository $offerRepository)
    {
        $this->offerRepository = $offerRepository;
    }

    public function getAllOffers() : Collection {
        return $this->offerRepository->findAllOfferDetailled();
    }

    public function getOfferById(int $offerId) : VOffersFullInfo {
        return $this->offerRepository->findOfferDetailledById($offerId);
    }

    public function orderAnOffer(array $data, int $offerId) : void {
        $adminMail = env('ADMIN_MAIL');
        $offer = $this->getOfferById($offerId);
        Mail::to($adminMail)->send(new OrderAnOfferMail($data, $offer));
    }

}