<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\Secret;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Crypt;
use Tests\TestCase;

class SecretApiTest extends TestCase
{
    use RefreshDatabase;

    /**
     * Test creating a secret successfully.
     */
    public function test_create_secret_successfully(): void
    {
        $response = $this->postJson('/api/v1/secrets', [
            'text' => 'My secret message',
            'ttlSeconds' => 3600,
            'maxViews' => 1,
        ]);

        $response->assertStatus(201)
            ->assertJsonStructure([
                'success',
                'message',
                'data' => [
                    'id',
                    'expiresAt',
                    'remainingViews',
                    'maxViews',
                ],
            ])
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.remainingViews', 1)
            ->assertJsonPath('data.maxViews', 1);
    }

    /**
     * Test creating a secret with default max views.
     */
    public function test_create_secret_with_default_max_views(): void
    {
        $response = $this->postJson('/api/v1/secrets', [
            'text' => 'My secret message',
        ]);

        $response->assertStatus(201)
            ->assertJsonPath('data.maxViews', 1)
            ->assertJsonPath('data.remainingViews', 1);
    }

    /**
     * Test validation error when text is missing.
     */
    public function test_validation_error_missing_text(): void
    {
        $response = $this->postJson('/api/v1/secrets', [
            'maxViews' => 1,
        ]);

        $response->assertStatus(422)
            ->assertJsonPath('success', false)
            ->assertJsonPath('message', 'Validation failed')
            ->assertJsonPath('code', 422)
            ->assertJsonStructure([
                'success',
                'message',
                'code',
                'details' => ['text'],
            ]);
    }

    /**
     * Test validation error when text exceeds max length.
     */
    public function test_validation_error_text_too_long(): void
    {
        $response = $this->postJson('/api/v1/secrets', [
            'text' => str_repeat('a', 10001),
        ]);

        $response->assertStatus(422)
            ->assertJsonPath('success', false)
            ->assertJsonStructure([
                'success',
                'message',
                'code',
                'details' => ['text'],
            ]);
    }

    /**
     * Test retrieving a secret successfully.
     */
    public function test_retrieve_secret_successfully(): void
    {
        // Create a secret
        $response = $this->postJson('/api/v1/secrets', [
            'text' => 'My secret message',
        ]);

        $secretId = $response['data']['id'];

        // Retrieve the secret
        $getResponse = $this->getJson("/api/v1/secrets/{$secretId}");

        $getResponse->assertStatus(200)
            ->assertJsonStructure([
                'success',
                'message',
                'data' => [
                    'id',
                    'text',
                    'remainingViews',
                    'maxViews',
                    'expiresAt',
                ],
            ])
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.text', 'My secret message')
            ->assertJsonPath('data.remainingViews', 0); // After one view, should be 0
    }

    /**
     * Test that secret is deleted after views are exhausted.
     */
    public function test_secret_deleted_after_views_exhausted(): void
    {
        // Create a secret with 1 max view
        $response = $this->postJson('/api/v1/secrets', [
            'text' => 'My secret message',
            'maxViews' => 1,
        ]);

        $secretId = $response['data']['id'];

        // Verify secret exists in database
        $this->assertDatabaseHas('secrets', ['id' => $secretId]);

        // Retrieve the secret (this exhausts the view)
        $getResponse = $this->getJson("/api/v1/secrets/{$secretId}");
        $getResponse->assertStatus(200);

        // Verify secret is deleted from database
        $this->assertDatabaseMissing('secrets', ['id' => $secretId]);
    }

    /**
     * Test retrieving non-existent secret returns 404.
     */
    public function test_retrieve_nonexistent_secret(): void
    {
        $response = $this->getJson('/api/v1/secrets/00000000-0000-0000-0000-000000000000');

        $response->assertStatus(404)
            ->assertJsonPath('success', false)
            ->assertJsonPath('message', 'Secret not found')
            ->assertJsonPath('code', 404);
    }

    /**
     * Test that expired secrets return 410 and are deleted.
     */
    public function test_expired_secret_returns_410(): void
    {
        // Create a secret with expired time
        $secret = Secret::create([
            'encrypted_text' => Crypt::encryptString('My secret'),
            'max_views' => 1,
            'remaining_views' => 1,
            'expires_at' => now()->subHours(1), // Expired 1 hour ago
        ]);

        $this->assertDatabaseHas('secrets', ['id' => $secret->id]);

        $response = $this->getJson("/api/v1/secrets/{$secret->id}");

        $response->assertStatus(410)
            ->assertJsonPath('success', false)
            ->assertJsonPath('message', 'Secret has expired');

        // Verify secret is deleted
        $this->assertDatabaseMissing('secrets', ['id' => $secret->id]);
    }

    /**
     * Test health endpoint.
     */
    public function test_health_endpoint(): void
    {
        $response = $this->getJson('/api/health');

        $response->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('message', 'API is healthy')
            ->assertJsonStructure([
                'success',
                'message',
                'data' => [
                    'status',
                    'timestamp',
                ],
            ]);
    }

    /**
     * Test multiple views with maxViews > 1.
     */
    public function test_multiple_views_decrements_counter(): void
    {
        // Create a secret with 3 max views
        $response = $this->postJson('/api/v1/secrets', [
            'text' => 'My secret message',
            'maxViews' => 3,
        ]);

        $secretId = $response['data']['id'];

        // First view
        $response1 = $this->getJson("/api/v1/secrets/{$secretId}");
        $response1->assertStatus(200)
            ->assertJsonPath('data.remainingViews', 2);

        // Second view
        $response2 = $this->getJson("/api/v1/secrets/{$secretId}");
        $response2->assertStatus(200)
            ->assertJsonPath('data.remainingViews', 1);

        // Third view
        $response3 = $this->getJson("/api/v1/secrets/{$secretId}");
        $response3->assertStatus(200)
            ->assertJsonPath('data.remainingViews', 0);

        // Fourth view should fail - secret exhausted and deleted
        $response4 = $this->getJson("/api/v1/secrets/{$secretId}");
        $response4->assertStatus(404);
    }
}
