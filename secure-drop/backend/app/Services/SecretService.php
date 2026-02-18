<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\Secret;
use App\Repositories\SecretRepository;
use Illuminate\Support\Facades\Crypt;

/**
 * SecretService handles all business logic for secrets.
 *
 * This service implements encryption/decryption, TTL validation,
 * and the burn-on-read functionality.
 */
class SecretService
{
    public function __construct(
        private readonly SecretRepository $repository
    ) {}

    /**
     * Create a new secret with optional TTL and max views.
     *
     * @param  string  $text  The secret text to store
     * @param  int|null  $ttlSeconds  Time-to-live in seconds
     * @param  int  $maxViews  Maximum number of views (default: 1)
     * @return array{
     *   id: string,
     *   expiresAt: string|null,
     *   remainingViews: int,
     *   maxViews: int
     * }
     */
    public function createSecret(
        string $text,
        ?int $ttlSeconds = null,
        int $maxViews = 1
    ): array {
        // Encrypt the text
        $encryptedText = Crypt::encryptString($text);

        // Calculate expiration time if TTL is provided
        $expiresAt = null;
        if ($ttlSeconds !== null && $ttlSeconds > 0) {
            $expiresAt = now()->addSeconds($ttlSeconds);
        }

        // Create the secret record
        $secret = $this->repository->create([
            'encrypted_text' => $encryptedText,
            'max_views' => $maxViews,
            'remaining_views' => $maxViews,
            'expires_at' => $expiresAt,
        ]);

        return [
            'id' => $secret->id,
            'expiresAt' => $secret->expires_at?->toIso8601String(),
            'remainingViews' => $secret->remaining_views,
            'maxViews' => $secret->max_views,
        ];
    }

    /**
     * Retrieve a secret by ID, decrypting it and handling view tracking.
     *
     * Implements burn-on-read: decrements remaining_views and deletes when exhausted.
     *
     * @param  string  $id  The UUID of the secret
     * @return array{
     *   id: string,
     *   text: string,
     *   remaining_views: int,
     *   max_views: int,
     *   expires_at: string|null
     * }
     *
     * @throws \Exception When secret is not found, expired, or exhausted
     */
    public function getSecret(string $id): array
    {
        // Find the secret
        $secret = $this->repository->findById($id);

        if ($secret === null) {
            throw new \Exception('Secret not found', 404);
        }

        // Check if expired
        if ($secret->hasExpired()) {
            $this->repository->delete($secret);
            throw new \Exception('Secret has expired', 410);
        }

        // Check if exhausted (no remaining views)
        if ($secret->isExhausted()) {
            $this->repository->delete($secret);
            throw new \Exception('Secret has been exhausted', 410);
        }

        // Decrypt the text
        try {
            $decryptedText = Crypt::decryptString($secret->encrypted_text);
        } catch (\Exception $e) {
            throw new \Exception('Failed to decrypt secret', 500);
        }

        // Decrement remaining views
        $secret = $this->repository->decrementViews($secret);

        // If this was the last view, delete the secret
        if ($secret->remaining_views <= 0) {
            $this->repository->delete($secret);
        }

        return [
            'id' => $secret->id,
            'text' => $decryptedText,
            'remainingViews' => $secret->remaining_views,
            'maxViews' => $secret->max_views,
            'expiresAt' => $secret->expires_at?->toIso8601String(),
        ];
    }
}
