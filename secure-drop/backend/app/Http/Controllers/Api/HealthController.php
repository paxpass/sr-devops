<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Traits\ApiResponse;
use Illuminate\Http\JsonResponse;

/**
 * HealthController provides health check endpoints.
 *
 * @group Health
 */
class HealthController extends Controller
{
    use ApiResponse;

    /**
     * Check API health status.
     *
     * Returns the current health status of the API.
     *
     * @response {
     *   "success": true,
     *   "message": "API is healthy",
     *   "data": {
     *     "status": "ok",
     *     "timestamp": "2026-02-17T12:51:30Z"
     *   }
     * }
     */
    public function __invoke(): JsonResponse
    {
        return $this->success([
            'status' => 'ok',
            'timestamp' => now()->toIso8601String(),
        ], 'API is healthy');
    }
}
