<?php

namespace App\Http\Controllers;

use App\Http\Requests\SendQuestionRequest;
use App\Services\ContactService;
use Exception;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ContactController extends Controller
{
    protected $contactService;

    public function __construct(ContactService $contactService)
    {
        $this->contactService = $contactService;
    }
    
    public function sendQuestion(SendQuestionRequest $request) : JsonResponse {
        $data = $request->validated();
        try {
            $this->contactService->sendQuestion($data['mail'], $data['question']);
            return response()->json();
        } catch (Exception $e) {
            return $this->responseWithErrorAndDefaultMessage($e);
        }
    }
}
