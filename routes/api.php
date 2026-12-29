<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\MediaController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Public routes (tanpa token)
|--------------------------------------------------------------------------
*/
Route::prefix('auth')->group(function () {
    Route::post('register', [AuthController::class, 'register']);
    Route::post('login', [AuthController::class, 'login']);
});

Route::apiResource('media', MediaController::class)
    ->only(['index', 'show'])
    ->parameters(['media' => 'media']);

/*
|--------------------------------------------------------------------------
| Protected routes (wajib token JWT)
|--------------------------------------------------------------------------
*/
Route::middleware('auth:api')->group(function () {
    Route::get('auth/me', [AuthController::class, 'me']);
    Route::post('auth/logout', [AuthController::class, 'logout']);

    // Koleksi pengguna: boleh untuk user maupun creator yang sudah login.
    Route::post('media/{media}/add-to-collection', [MediaController::class, 'addToCollection']);
    Route::delete('media/{media}/remove-from-collection', [MediaController::class, 'removeFromCollection']);
    Route::get('users/{user}/collection', [MediaController::class, 'userCollection']);

    /*
    | Creator Studio: hanya role creator (auth:api harus lebih dulu dari role).
    */
    Route::middleware('role:creator')->prefix('creator')->group(function () {
        Route::apiResource('media', MediaController::class)
            ->parameters(['media' => 'media'])
            ->names('creator.media');
    });
});
