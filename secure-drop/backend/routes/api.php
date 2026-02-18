<?php

declare(strict_types=1);

use App\Http\Controllers\Api\HealthController;
use App\Http\Controllers\Api\SecretController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider and all of them will
| be assigned to the "api" middleware group. Make something great!
|
*/

// Health check endpoint
Route::get('/health', HealthController::class)->name('health');

// API v1 routes
Route::prefix('v1')->group(function () {
    // Secret endpoints
    Route::post('/secrets', [SecretController::class, 'store'])->name('secrets.store');
    Route::get('/secrets/{id}', [SecretController::class, 'show'])->name('secrets.show');
});
