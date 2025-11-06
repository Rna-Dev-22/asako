<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\FacebookWebhookController;
use App\Http\Controllers\FacebookController;

/*
|--------------------------------------------------------------------------
| Web Routes
|--------------------------------------------------------------------------
|
| Here is where you can register web routes for your application. These
| routes are loaded by the RouteServiceProvider within a group which
| contains the "web" middleware group. Now create something great!
|
*/

use App\Http\Controllers\FcmController;


Route::put('/api/v1/update-device-token', [FcmController::class, 'updateDeviceToken']);

Route::get('/', function () {
    return view('welcome');
});

Route::get('/hello-world', function () {
    return '<h1>Hello World</h1>';
});

Route::get('/facebook/webhook', [FacebookWebhookController::class, 'verify']);
Route::post('/facebook/webhook', [FacebookWebhookController::class, 'receive']);


Route::get('/facebook/connect', [FacebookController::class, 'redirectToFacebook']);
Route::get('/facebook/callback', [FacebookController::class, 'handleFacebookCallback']);

