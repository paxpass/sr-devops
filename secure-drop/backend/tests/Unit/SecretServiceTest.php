<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Models\Secret;
use App\Repositories\SecretRepository;
use App\Services\SecretService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Crypt;
use Tests\TestCase;

class SecretServiceTest extends TestCase
{
    use RefreshDatabase;

    private SecretService $secretService;

    private SecretRepository $secretRepository;

    protected function setUp(): void
    {
        parent::setUp();
        $this->secretRepository = app(SecretRepository::class);
        $this->secretService = new SecretService($this->secretRepository);
    }

    /**
     * Test creating a secret with text encryption.
     */
    public function test_create_secret_encrypts_text(): void
    {
        $plainText = 'My secret message';
        $result = $this->secretService->createSecret($plainText);

        $this->assertArrayHasKey('id', $result);
        $this->assertArrayHasKey('expiresAt', $result);
        $this->assertArrayHasKey('remainingViews', $result);
        $this->assertArrayHasKey('maxViews', $result);

        // Verify secret is encrypted in database
        $secret = Secret::find($result['id']);
        $this->assertNotNull($secret);
        $this->assertNotEquals($plainText, $secret->encrypted_text);

        // Verify decryption works
        $decrypted = Crypt::decryptString($secret->encrypted_text);
        $this->assertEquals($plainText, $decrypted);
    }

    /**
     * Test creating a secret with TTL.
     */
    public function test_create_secret_with_ttl(): void
    {
        $ttlSeconds = 3600;
        $result = $this->secretService->createSecret('My secret', $ttlSeconds);

        $this->assertNotNull($result['expiresAt']);

        // Verify the expiration time is approximately 1 hour from now
        $secret = Secret::find($result['id']);
        $this->assertTrue($secret->expires_at->isFuture());
    }

    /**
     * Test creating a secret with custom max views.
     */
    public function test_create_secret_with_custom_max_views(): void
    {
        $result = $this->secretService->createSecret('My secret', maxViews: 5);

        $this->assertEquals(5, $result['maxViews']);
        $this->assertEquals(5, $result['remainingViews']);
    }

    /**
     * Test retrieving and decrypting a secret.
     */
    public function test_get_secret_decrypts_text(): void
    {
        $plainText = 'My secret message';
        $createResult = $this->secretService->createSecret($plainText);
        $secretId = $createResult['id'];

        $getResult = $this->secretService->getSecret($secretId);

        $this->assertEquals($plainText, $getResult['text']);
        $this->assertEquals($secretId, $getResult['id']);
    }

    /**
     * Test that getting a secret decrements remaining views.
     */
    public function test_get_secret_decrements_views(): void
    {
        $createResult = $this->secretService->createSecret('My secret', maxViews: 3);
        $secretId = $createResult['id'];

        // First view
        $result1 = $this->secretService->getSecret($secretId);
        $this->assertEquals(2, $result1['remainingViews']);

        // Second view
        $result2 = $this->secretService->getSecret($secretId);
        $this->assertEquals(1, $result2['remainingViews']);

        // Third view
        $result3 = $this->secretService->getSecret($secretId);
        $this->assertEquals(0, $result3['remainingViews']);
    }

    /**
     * Test that secret is deleted when views are exhausted.
     */
    public function test_get_secret_deletes_when_exhausted(): void
    {
        $createResult = $this->secretService->createSecret('My secret', maxViews: 1);
        $secretId = $createResult['id'];

        $this->assertNotNull(Secret::find($secretId));

        $this->secretService->getSecret($secretId);

        // Secret should be deleted after last view
        $this->assertNull(Secret::find($secretId));
    }

    /**
     * Test retrieving non-existent secret throws exception.
     */
    public function test_get_secret_not_found(): void
    {
        $this->expectException(\Exception::class);
        $this->expectExceptionMessage('Secret not found');
        $this->expectExceptionCode(404);

        $this->secretService->getSecret('00000000-0000-0000-0000-000000000000');
    }

    /**
     * Test retrieving expired secret throws exception and deletes it.
     */
    public function test_get_secret_expired(): void
    {
        $secret = Secret::create([
            'encrypted_text' => Crypt::encryptString('My secret'),
            'max_views' => 1,
            'remaining_views' => 1,
            'expires_at' => now()->subHours(1),
        ]);

        $this->expectException(\Exception::class);
        $this->expectExceptionMessage('Secret has expired');
        $this->expectExceptionCode(410);

        try {
            $this->secretService->getSecret($secret->id);
        } finally {
            // Verify secret is deleted
            $this->assertNull(Secret::find($secret->id));
        }
    }

    /**
     * Test retrieving exhausted secret throws exception and deletes it.
     */
    public function test_get_secret_exhausted(): void
    {
        $secret = Secret::create([
            'encrypted_text' => Crypt::encryptString('My secret'),
            'max_views' => 1,
            'remaining_views' => 0, // Already exhausted
        ]);

        $this->expectException(\Exception::class);
        $this->expectExceptionMessage('Secret has been exhausted');
        $this->expectExceptionCode(410);

        try {
            $this->secretService->getSecret($secret->id);
        } finally {
            // Verify secret is deleted
            $this->assertNull(Secret::find($secret->id));
        }
    }
}
