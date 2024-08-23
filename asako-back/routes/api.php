<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\CashMovementController;
use App\Http\Controllers\CashMovementTypeController;
use App\Http\Controllers\CashRegisterController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\ProfilController;
use App\Http\Controllers\ProjectController;
use App\Http\Controllers\ProjectTypeController;
use App\Http\Controllers\ResetPasswordController;
use App\Http\Controllers\RoleController;
use App\Http\Controllers\SupplierController;
use Illuminate\Auth\Notifications\ResetPassword;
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
    Route::post('/reset-password', [AuthController::class, 'resetPassword']);
});


Route::group([
    'prefix' => 'v1/projects'
], function ($router) {
    Route::get('/', [ProjectController::class, 'getClientConnectedProject']);
    Route::get('/types', [ProjectTypeController::class, 'getAllProjectType']);
    Route::post('/', [ProjectController::class, 'createProject']);
    Route::put('/{id}', [ProjectController::class, 'updateProject']);
    Route::delete('/{id}', [ProjectController::class, 'deleteProject']);
    Route::post('/{projectId}/members', [ProjectController::class, 'addMember']);
    Route::get('/{projectId}/members', [ProjectController::class, 'getMembers']);
    Route::put('/{projectId}/members/{memberId}', [ProjectController::class, 'updateMember']);
    Route::delete('/{projectId}/members/{memberId}', [ProjectController::class, 'removeMember']);
    Route::get('/{projectId}/cash-registers-flow', [CashRegisterController::class, 'getCashRegisterFlowByProject']);
    Route::get('/{projectId}/flow', [ProjectController::class, 'getProjectFlowById']);
    Route::get('/{projectId}/profil', [AuthController::class, 'getProfil']);
});

Route::group([
    'prefix' => 'v1/products'
], function ($router) {
    Route::get('/', [ProductController::class, 'getAllProducts']);
});

Route::group([
    'prefix' => 'v1/suppliers'
], function ($router) {
    Route::post('/', [SupplierController::class, 'createSupplier']);
    Route::get('/', [SupplierController::class, 'getSupplierByProducts']);
    Route::get('/{id}', [SupplierController::class, 'getSupplierById']);
    Route::put('/{id}', [SupplierController::class, 'updateSupplier']);
    Route::post('/{id}/products', [SupplierController::class, 'addSupplierProduct']);
    Route::put('/{supplierId}/products/{productId}/notices', [SupplierController::class, 'updateNotices']);
    Route::put('/{supplierId}/products/{productId}', [SupplierController::class, 'updateSupplierProduct']);
    Route::delete('/{supplierId}/products/{productId}', [SupplierController::class, 'deleteSupplierProduct']);
});

Route::post('v1/validate-supplier', [SupplierController::class, 'validateSupplierInformation']);

Route::group([
    'prefix' => 'v1/roles'
], function ($router) {
    Route::get('/', [RoleController::class, 'getAllRole']);
});


Route::group([
    'prefix' => 'v1/projects/{projectId}/products'
], function ($router) {
    Route::get('/', [ProductController::class, 'getProductByProject']);
});

Route::group([
    'prefix' => 'v1/projects/{projectId}/cash-movements'
], function ($router) {
    Route::post('/', [CashMovementController::class, 'addCashMovement']);
    Route::get('/', [CashMovementController::class, 'getCashMovement']);
    Route::get('/options', [CashMovementController::class, 'getAllCashMovementOptionByProject']);
    Route::get('/filtered', [CashMovementController::class, 'getFilteredCashMovementByProject']);
    Route::put('/{cashMovementId}', [CashMovementController::class, 'updateCashMovement']);
    Route::delete('/{cashMovementId}', [CashMovementController::class, 'deleteCashMovement']);
});

Route::group([
    'prefix' => 'v1/projects/{projectId}/cash-movement-types'
], function ($router) {
    Route::get('/', [CashMovementTypeController::class, 'getCashMovementTypeByProject']);
    Route::post('/', [CashMovementTypeController::class, 'addNewCashMovementType']);
    Route::put('/{cashMovementTypeId}', [CashMovementTypeController::class, 'updateCashMovementType']);
});

Route::group([
    'prefix' => 'v1/projects/{projectId}/cash-registers'
], function ($router) {
    Route::post('/', [CashRegisterController::class, 'saveNewCashRegister']);
    Route::put('/{cashRegisterId}', [CashRegisterController::class, 'updateCashRegister']);
    Route::get('/', [CashRegisterController::class, 'getCashRegisterByProject']);
    Route::get('/{cashRegisterId}/cash-movements', [CashMovementController::class, 'getCashMovementByCashRegister']);
});

Route::get('/v1/profils', [ProfilController::class, 'getAllProfil']);