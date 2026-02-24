<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreSecretRequest;
use App\Services\SecretService;
use App\Traits\ApiResponse;
use Illuminate\Http\JsonResponse;

/**
 * SecretController handles API endpoints for secret management.
 *
 * @group Secrets
 */
class SecretController extends Controller
{
    use ApiResponse;

    public function __construct(
        private readonly SecretService $secretService
    ) {}

    /**
     * Create a new secret.
     *
     * Stores an encrypted secret with optional time-to-live and view limits.
     * The secret is encrypted at rest using Laravel's encryption.
     *
     * @bodyParam text string required The secret text to store. Must be between 1 and 10000 characters.
     * @bodyParam ttlSeconds integer optional Time-to-live in seconds. Must be between 1 and 2592000 (30 days).
     * @bodyParam maxViews integer optional Maximum number of times the secret can be viewed. Default is 1. Must be between 1 and 100.
     *
     * @response 201 {
     *   "success": true,
     *   "message": "Secret created successfully",
     *   "data": {
     *     "id": "550e8400-e29b-41d4-a716-446655440000",
     *     "expiresAt": "2026-02-17T13:51:30Z",
     *     "remainingViews": 1,
     *     "maxViews": 1
     *   }
     * }
     * @response 422 {
     *   "success": false,
     *   "message": "Validation failed",
     *   "code": 422,
     *   "details": {
     *     "text": ["The text field is required."]
     *   }
     * }
     */
    public function store(StoreSecretRequest $request): JsonResponse
    {
        $validated = $request->validated();

        $result = $this->secretService->createSecret(
            text: $validated['text'],
            ttlSeconds: $validated['ttlSeconds'] ?? null,
            maxViews: $validated['maxViews'] ?? 1
        );

        return $this->created($result, 'Secret created successfully');
    }

    /**
     * Retrieve and decrypt a secret.
     *
     * Returns the decrypted secret text. This operation decrements the remaining views count.
     * When remaining views reaches 0, the secret is permanently deleted.
     * If the secret has expired or been exhausted, it is deleted and an error is returned.
     *
     * @urlParam id string required The UUID of the secret to retrieve.
     *
     * @response 200 {
     *   "success": true,
     *   "message": null,
     *   "data": {
     *     "id": "550e8400-e29b-41d4-a716-446655440000",
     *     "text": "This is my secret message",
     *     "remainingViews": 0,
     *     "maxViews": 1,
     *     "expiresAt": "2026-02-17T13:51:30Z"
     *   }
     * }
     * @response 404 {
     *   "success": false,
     *   "message": "Secret not found",
     *   "code": 404
     * }
     * @response 410 {
     *   "success": false,
     *   "message": "Secret has expired",
     *   "code": 410
     * }
     */
    public function show(string $id): JsonResponse
    {
        try {
            $result = $this->secretService->getSecret($id);

            return $this->success($result);
        } catch (\Exception $e) {
            $statusCode = $e->getCode() ?: 500;

            return $this->error($e->getMessage(), $statusCode);
        }
    }
}
