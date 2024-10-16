<?php

namespace App\Http\Controllers;

use App\Http\Requests\OrderAnOfferRequest;
use App\Services\OfferService;
use Exception;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class OfferController extends Controller
{
    
    protected $offerService;

    public function __construct(OfferService $offerService) {
        $this->offerService = $offerService;
    }

    public function getAllOffers() : JsonResponse {
        try {
            $data = $this->offerService->getAllOffers();
            return response()->json($data);
        } catch (Exception $e) {
            return $this->responseWithErrorAndDefaultMessage($e);
        }
    }

    public function orderAnOffer(OrderAnOfferRequest $request, int $offerId) : JsonResponse {
        try {
            $data = $request->validated();
            $this->offerService->orderAnOffer($data, $offerId);
            return response()->json();
        } catch (Exception $e) {
            return $this->responseWithErrorAndDefaultMessage($e);
        }
    }
}
