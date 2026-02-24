<?php

declare(strict_types=1);

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Validation\ValidationException;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        api: __DIR__.'/../routes/api.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware) {
        $middleware->api(append: [
            // Add CORS support for the React frontend
            'cors',
        ]);

        // Define middleware aliases
        $middleware->alias([
            'cors' => \Illuminate\Http\Middleware\HandleCors::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions) {
        $exceptions->renderable(function (ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'code' => 422,
                'details' => $e->errors(),
            ], 422);
        });

        $exceptions->renderable(function (\Throwable $e) {
            // Handle custom exceptions with codes
            if ($e instanceof HttpResponseException) {
                return $e->getResponse();
            }

            // Generic error handling
            $code = method_exists($e, 'getStatusCode') ? $e->getStatusCode() : 500;
            if ($code < 100 || $code > 599) {
                $code = 500;
            }

            return response()->json([
                'success' => false,
                'message' => $e->getMessage() ?: 'An error occurred',
                'code' => $code,
            ], $code);
        });
    })
    ->create();
