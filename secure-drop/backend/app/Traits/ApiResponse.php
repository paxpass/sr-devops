<?php

declare(strict_types=1);

namespace App\Traits;

use Illuminate\Http\JsonResponse;

/**
 * ApiResponse trait provides consistent JSON response formatting.
 *
 * Used by controllers to maintain consistent API response shapes.
 */
trait ApiResponse
{
    /**
     * Send a success response.
     *
     * @param  mixed  $data  The response data
     * @param  string|null  $message  Success message
     * @param  int  $statusCode  HTTP status code (default 200)
     */
    protected function success(
        mixed $data = null,
        ?string $message = null,
        int $statusCode = 200
    ): JsonResponse {
        return response()->json([
            'success' => true,
            'message' => $message,
            'data' => $data,
        ], $statusCode);
    }

    /**
     * Send a created response (201).
     *
     * @param  mixed  $data  The response data
     * @param  string|null  $message  Success message
     */
    protected function created(
        mixed $data = null,
        ?string $message = 'Resource created successfully'
    ): JsonResponse {
        return $this->success($data, $message, 201);
    }

    /**
     * Send an error response.
     *
     * @param  string  $message  Error message
     * @param  int  $code  Error code (HTTP status)
     * @param  mixed  $details  Optional additional error details
     */
    protected function error(
        string $message,
        int $code = 400,
        mixed $details = null
    ): JsonResponse {
        $response = [
            'success' => false,
            'message' => $message,
            'code' => $code,
        ];

        if ($details !== null) {
            $response['details'] = $details;
        }

        return response()->json($response, $code);
    }

    /**
     * Send a validation error response.
     *
     * @param  array<string, array<int, string>>  $errors  Validation errors
     */
    protected function validationError(
        array $errors,
        string $message = 'Validation failed'
    ): JsonResponse {
        return $this->error($message, 422, $errors);
    }
}
