<?php

namespace Tests\Feature\Api;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_register_creates_user_and_returns_token(): void
    {
        $response = $this->postJson('/api/register', [
            'name' => 'Budi Peserta',
            'email' => 'budi@test.test',
            'password' => 'password',
            'password_confirmation' => 'password',
        ]);

        $response->assertStatus(201)
            ->assertJson(['success' => true])
            ->assertJsonStructure(['success', 'data' => ['user' => ['id', 'name', 'email'], 'token']]);

        $this->assertDatabaseHas('users', ['email' => 'budi@test.test']);
    }

    public function test_register_validates_required_fields(): void
    {
        $response = $this->postJson('/api/register', []);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['name', 'email', 'password']);
    }

    public function test_register_validates_unique_email(): void
    {
        User::create([
            'name' => 'Existing',
            'email' => 'taken@test.test',
            'password' => 'password',
        ]);

        $response = $this->postJson('/api/register', [
            'name' => 'New',
            'email' => 'taken@test.test',
            'password' => 'password',
            'password_confirmation' => 'password',
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['email']);
    }

    public function test_register_validates_password_min_length(): void
    {
        $response = $this->postJson('/api/register', [
            'name' => 'Test',
            'email' => 'test@test.test',
            'password' => 'short',
            'password_confirmation' => 'short',
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['password']);
    }

    public function test_login_returns_token(): void
    {
        User::create([
            'name' => 'Budi',
            'email' => 'budi@test.test',
            'password' => 'password',
        ]);

        $response = $this->postJson('/api/login', [
            'email' => 'budi@test.test',
            'password' => 'password',
        ]);

        $response->assertOk()
            ->assertJson(['success' => true])
            ->assertJsonStructure(['success', 'data' => ['user', 'token']]);
    }

    public function test_login_fails_with_wrong_password(): void
    {
        User::create([
            'name' => 'Budi',
            'email' => 'budi@test.test',
            'password' => 'password',
        ]);

        $response = $this->postJson('/api/login', [
            'email' => 'budi@test.test',
            'password' => 'wrong',
        ]);

        $response->assertStatus(401)
            ->assertJson(['success' => false, 'code' => 'INVALID_CREDENTIALS']);
    }

    public function test_me_returns_authenticated_user(): void
    {
        $user = User::create([
            'name' => 'Budi',
            'email' => 'budi@test.test',
            'password' => 'password',
        ]);

        $response = $this->actingAs($user, 'sanctum')
            ->getJson('/api/me');

        $response->assertOk()
            ->assertJson(['success' => true, 'data' => ['email' => 'budi@test.test']]);
    }

    public function test_me_requires_auth(): void
    {
        $response = $this->getJson('/api/me');

        $response->assertStatus(401);
    }

    public function test_logout_revokes_token(): void
    {
        $user = User::create([
            'name' => 'Budi',
            'email' => 'budi@test.test',
            'password' => 'password',
        ]);

        $token = $user->createToken('api')->plainTextToken;

        $response = $this->withHeader('Authorization', "Bearer {$token}")
            ->postJson('/api/logout');

        $response->assertOk()
            ->assertJson(['success' => true]);

        $this->assertDatabaseMissing('personal_access_tokens', [
            'tokenable_id' => $user->id,
        ]);
    }
}
