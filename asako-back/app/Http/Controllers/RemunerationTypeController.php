<?php

namespace App\Http\Controllers;

use App\Models\RemunerationType;
use Illuminate\Http\JsonResponse;

class RemunerationTypeController extends Controller
{
    public function index(): JsonResponse
    {        
        $types = RemunerationType::query()
            ->select('id', 'name')
            ->orderBy('name')
            ->get();

        return response()->json($types);
    }
}
