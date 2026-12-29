<?php

namespace App\Http\Controllers;

use App\Http\Requests\LoginRequest;
use App\Http\Requests\RegisterRequest;
use App\Models\User;
use Illuminate\Http\JsonResponse;

class AuthController extends Controller
{
    public function register(RegisterRequest $request): JsonResponse
    {
        // Password di-hash otomatis oleh cast 'hashed'; role memakai default DB ('user').
        $user = User::create($request->only('name', 'email', 'password'));

        return response()->json([
            'message' => 'User registered successfully',
            'user' => $user->fresh(),
        ], 201);
    }

    public function login(LoginRequest $request): JsonResponse
    {
        $token = auth('api')->attempt($request->only('email', 'password'));

        if (! $token) {
            return response()->json(['message' => 'Invalid email or password'], 401);
        }

        return response()->json([
            'message' => 'Login successfully',
            'user' => auth('api')->user(),
            'token' => $token,
            'token_type' => 'bearer',
            'expires_in' => auth('api')->factory()->getTTL() * 60,
        ]);
    }

    public function me(): JsonResponse
    {
        return response()->json(['user' => auth('api')->user()], 200);
    }

    public function logout(): JsonResponse
    {
        auth('api')->logout(); // token masuk blacklist, tidak bisa dipakai lagi

        return response()->json(['message' => 'Successfully logged out']);
    }
}
