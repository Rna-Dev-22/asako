<?php

use App\Http\Controllers\ProjectController;
use Illuminate\Support\Facades\Route;
/**
 * Ici se trouve les routes pour la fonctionnalité du choix d'un projet
 */


 Route::prefix('project')->group(function() {
    Route::post('create', [ProjectController::class, 'createProject']);
 });


