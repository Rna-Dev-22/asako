<?php

namespace App\Http\Controllers;

use App\Services\DashboardService;
use Illuminate\Http\Request;

class DashboardController extends ConnectedController
{
    protected $dashboardService;

    public function __construct(DashboardService $dashboardService)
    {
        parent::__construct();
        $this->dashboardService = $dashboardService;
    }

    public function getAllValideYear(int $projectId)
    {
        try {
            $years = $this->dashboardService->getAllYearByProject($projectId);

            return response()->json($years);
        } catch (\Exception $e) {
            return $this->responseWithErrorAndDefaultMessage($e);
        }
    }

    public function getProfitDashboardByYear(Request $request, int $projectId)
    {
        try {
            $year = $request->input('year');
            $data = $this->dashboardService->getProfitsDashboardByYear($projectId, $year);

            return response()->json($data);
        } catch (\Exception $e) {
            return $this->responseWithErrorAndDefaultMessage($e);
        }
    }

    public function getNbOrderInProject(int $projectId)
    {
        try {
            $data = $this->dashboardService->getNbOrderInProject($projectId);

            return response()->json($data);
        } catch (\Exception $e) {
            return $this->responseWithErrorAndDefaultMessage($e);
        }
    }

    public function getNbMemberInProject(int $projectId)
    {
        try {
            $data = $this->dashboardService->getNbMemberInProject($projectId);

            return response()->json($data);
        } catch (\Exception $e) {
            return $this->responseWithErrorAndDefaultMessage($e);
        }
    }
}
