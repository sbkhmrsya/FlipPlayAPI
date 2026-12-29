<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_register_with_default_user_role(): void
    {
        $this->postJson('/api/auth/register', [
            'name' => 'Marsya',
            'email' => 'marsya@example.com',
            'password' => 'password123',
        ])->assertCreated()
            ->assertJsonPath('user.role', 'user');

        $this->assertDatabaseHas('users', ['email' => 'marsya@example.com', 'role' => 'user']);
    }

    public function test_role_cannot_be_set_from_register_request(): void
    {
        $this->postJson('/api/auth/register', [
            'name' => 'Nakal',
            'email' => 'nakal@example.com',
            'password' => 'password123',
            'role' => 'creator',
        ])->assertCreated()
            ->assertJsonPath('user.role', 'user');

        $this->assertDatabaseHas('users', ['email' => 'nakal@example.com', 'role' => 'user']);
    }

    public function test_register_validates_input(): void
    {
        $this->postJson('/api/auth/register', [])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['name', 'email', 'password']);
    }

    public function test_login_returns_token_and_wrong_password_is_rejected(): void
    {
        User::factory()->create(['email' => 'a@example.com']); // password: "password"

        $this->postJson('/api/auth/login', ['email' => 'a@example.com', 'password' => 'password'])
            ->assertOk()
            ->assertJsonStructure(['message', 'user', 'token']);

        $this->postJson('/api/auth/login', ['email' => 'a@example.com', 'password' => 'salah'])
            ->assertUnauthorized();
    }

    public function test_me_requires_token_and_returns_profile_with_token(): void
    {
        $this->getJson('/api/auth/me')->assertUnauthorized();

        User::factory()->create(['email' => 'a@example.com']);
        $token = $this->postJson('/api/auth/login', ['email' => 'a@example.com', 'password' => 'password'])
            ->json('token');

        $this->getJson('/api/auth/me', ['Authorization' => "Bearer {$token}"])
            ->assertOk()
            ->assertJsonPath('user.email', 'a@example.com');
    }

    public function test_logged_out_token_cannot_be_used_again(): void
    {
        User::factory()->create(['email' => 'a@example.com']);
        $token = $this->postJson('/api/auth/login', ['email' => 'a@example.com', 'password' => 'password'])
            ->json('token');
        $headers = ['Authorization' => "Bearer {$token}"];

        $this->postJson('/api/auth/logout', [], $headers)->assertOk();

        // Reset guard yang di-cache agar request berikutnya benar-benar memeriksa token.
        $this->app['auth']->forgetGuards();

        $this->getJson('/api/auth/me', $headers)->assertUnauthorized();
    }

    public function test_protected_routes_reject_requests_without_token(): void
    {
        $this->postJson('/api/auth/logout')->assertUnauthorized();
        $this->postJson('/api/creator/media', [])->assertUnauthorized();
        $this->getJson('/api/media')->assertOk(); // public
    }
}
