<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Socialite\Facades\Socialite;
use Laravel\Socialite\Two\User as GoogleUser;
use Tests\TestCase;

class GoogleLoginTest extends TestCase
{
    use RefreshDatabase;

    public function test_google_login_creates_new_user_and_signs_in(): void
    {
        Socialite::fake('google', GoogleUser::fake([
            'id' => 'google-123',
            'name' => 'Budi Google',
            'email' => 'budi@gmail.com',
            'avatar' => 'https://example.com/budi.jpg',
            'verified_email' => true,
        ]));

        $response = $this->get('/auth/google/callback');

        $response->assertRedirect('/dashboard');
        $this->assertAuthenticated();

        $user = User::where('email', 'budi@gmail.com')->first();

        $this->assertNotNull($user);
        $this->assertSame('google-123', $user->google_id);
        $this->assertSame('https://example.com/budi.jpg', $user->avatar);
        $this->assertNotNull($user->email_verified_at);
        $this->assertNull($user->password);

        $me = $this->get('/auth/me');

        $me->assertOk()
            ->assertJsonPath('user.email', 'budi@gmail.com')
            ->assertJsonPath('user.name', 'Budi Google');
    }

    public function test_google_login_links_existing_account_by_email(): void
    {
        $user = User::factory()->create(['email' => 'budi@gmail.com']);

        Socialite::fake('google', GoogleUser::fake([
            'id' => 'google-456',
            'name' => 'Budi Google',
            'email' => 'budi@gmail.com',
            'avatar' => 'https://example.com/budi.jpg',
            'verified_email' => true,
        ]));

        $response = $this->get('/auth/google/callback');

        $response->assertRedirect('/dashboard');
        $this->assertAuthenticatedAs($user);

        $this->assertSame('google-456', $user->fresh()->google_id);
        $this->assertSame('https://example.com/budi.jpg', $user->fresh()->avatar);
    }

    public function test_google_login_rejects_unverified_email(): void
    {
        Socialite::fake('google', GoogleUser::fake([
            'id' => 'google-789',
            'name' => 'Budi Google',
            'email' => 'budi@gmail.com',
            'avatar' => 'https://example.com/budi.jpg',
            'verified_email' => false,
        ]));

        $response = $this->get('/auth/google/callback');

        $response->assertRedirect('/login?error=google_email');
        $this->assertGuest();
    }
}
