<?php

namespace App\Http\Controllers;

use App\Http\Controllers\RemunerationPointsController;
use Illuminate\Http\Request;
use App\Services\RemunerationPointsService;

class RemunerationPointsController extends Controller
{
    protected RemunerationPointsService $service;

    public function __construct(RemunerationPointsService $service)
    {
        $this->service = $service;
    }

    public function history(Request $request, int $project, int $user)
    {
        $year = (int)($request->query('year') ?? now()->year);

        $request->validate([
            'year' => 'nullable|integer|min:2000|max:' . (now()->year + 1),
        ]);

        $data = $this->service->getHistory($project, $user, $year);

        return response()->json($data);
    }

    public function monthlyDetails(Request $request, int $project, int $user)
    {
        $year  = (int)($request->query('year')  ?? now()->year);
        $month = (int)($request->query('month') ?? now()->month);

        $request->validate([
            'year'  => 'nullable|integer|min:2000|max:' . (now()->year + 1),
            'month' => 'nullable|integer|min:1|max:12',
        ]);

        $data = $this->service->getMonthlyDetails($project, $user, $year, $month);

        return response()->json($data);
    }
}
