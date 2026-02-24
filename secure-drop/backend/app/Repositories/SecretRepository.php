<?php

declare(strict_types=1);

namespace App\Repositories;

use App\Models\Secret;
use Illuminate\Support\Carbon;

/**
 * SecretRepository handles all database operations for secrets.
 *
 * This repository implements the repository pattern to provide
 * a clean abstraction layer for database operations.
 */
class SecretRepository
{
    /**
     * Create a new secret record in the database.
     *
     * @param array{
     *   encrypted_text: string,
     *   max_views: int,
     *   remaining_views: int,
     *   expires_at: Carbon|null
     * } $data
     */
    public function create(array $data): Secret
    {
        return Secret::create($data);
    }

    /**
     * Find a secret by its ID.
     *
     * @param  string  $id  The UUID of the secret
     */
    public function findById(string $id): ?Secret
    {
        return Secret::find($id);
    }

    /**
     * Decrement the remaining views for a secret.
     */
    public function decrementViews(Secret $secret): Secret
    {
        $secret->decrement('remaining_views');

        return $secret->refresh();
    }

    /**
     * Delete a secret from the database.
     */
    public function delete(Secret $secret): bool
    {
        return (bool) $secret->delete();
    }

    /**
     * Delete expired secrets that are no longer valid.
     * This should be called periodically via a scheduled task.
     */
    public function deleteExpiredSecrets(): int
    {
        return Secret::where('expires_at', '<', now())->delete();
    }

    /**
     * Delete secrets with zero remaining views.
     * This should be called periodically via a scheduled task.
     */
    public function deleteExhaustedSecrets(): int
    {
        return Secret::where('remaining_views', '<=', 0)->delete();
    }
}
