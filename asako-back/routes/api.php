<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\ProjectController;
use App\Http\Controllers\ProjectTypeController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider within a group which
| is assigned the "api" middleware group. Enjoy building your API!
|
*/

Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
    return $request->user();
});


Route::group([
    'prefix' => 'v1/auth'
], function ($router) {
    Route::post('/login', [AuthController::class, 'login']);
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/refresh', [AuthController::class, 'refresh']);
    Route::post('/me', [AuthController::class, 'me']);
});


Route::group([
    'prefix' => 'v1/projects'
], function ($router) {
    Route::get('/', [ProjectController::class, 'getClientConnectedProject']);
    Route::get('/types', [ProjectTypeController::class, 'getAllProjectType']);
    Route::post('/', [ProjectController::class, 'createProject']);
    Route::put('/{id}', [ProjectController::class, 'updateProject']);
    Route::delete('/{id}', [ProjectController::class, 'deleteProject']);
});
