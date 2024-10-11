<?php

use Illuminate\Support\Facades\Route;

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


Route::get('/test-fcm-token', [FCMController::class, 'testFcmToken']);
Route::put('/api/v1/update-device-token', [FcmController::class, 'updateDeviceToken']);
Route::get('notify', [FcmController::class, 'sendFcmNotification']);

Route::get('/', function () {
    return view('welcome');
});

Route::get('/hello-world', function () {
    return '<h1>Hello World</h1>';
});

