<?php

declare(strict_types=1);

return [
    /*
     * The type of documentation output to generate.
     * Options: "static" or "laravel"
     */
    'type' => env('SCRIBE_TYPE', 'static'),

    /*
     * The path where documentation will be generated.
     */
    'static' => [
        'output_path' => 'public/docs',
    ],

    'laravel' => [
        'docs_url' => '/docs',
        'assets_directory' => null,
    ],

    /*
     * The title of your API documentation.
     */
    'title' => 'Secure Drop API',

    /*
     * The description of your API documentation.
     */
    'description' => 'API documentation for the Secure Drop service - Anonymous secret sharing with encryption.',

    /*
     * The base URL of your API.
     */
    'base_url' => env('APP_URL', 'http://localhost:8000').'/api',

    /*
     * The authentication token to use for API requests (if applicable).
     */
    'auth' => [
        'enabled' => false,
    ],

    /*
     * Endpoint patterns to exclude from documentation.
     */
    'exclude_routes' => [
        'laravel.telescope.*',
        'laravel.horizon.*',
    ],

    /*
     * Which strategies Scribe should use to extract information from your routes.
     */
    'strategies' => [
        'metadata' => [
            \Knuckles\Scribe\Extracting\Strategies\Metadata\GetFromMetadataAttributes::class,
        ],
        'urlParameters' => [
            \Knuckles\Scribe\Extracting\Strategies\UrlParameters\GetFromPhpDocOnly::class,
        ],
        'queryParameters' => [
            \Knuckles\Scribe\Extracting\Strategies\QueryParameters\GetFromPhpDocOnly::class,
        ],
        'headers' => [
            \Knuckles\Scribe\Extracting\Strategies\Headers\GetFromPhpDocOnly::class,
        ],
        'bodyParameters' => [
            \Knuckles\Scribe\Extracting\Strategies\BodyParameters\GetFromPhpDocOnly::class,
        ],
        'responses' => [
            \Knuckles\Scribe\Extracting\Strategies\Responses\UseResponseFileStrategy::class,
            \Knuckles\Scribe\Extracting\Strategies\Responses\GetFromPhpDocOnly::class,
        ],
        'responseFields' => [
            \Knuckles\Scribe\Extracting\Strategies\ResponseFields\GetFromPhpDocOnly::class,
        ],
    ],

    /*
     * Whether to use absolute URLs in the documentation.
     */
    'use_absolute_urls' => env('SCRIBE_USE_ABSOLUTE_URLS', true),

    /*
     * Postman collection settings.
     */
    'postman' => [
        'enabled' => true,
    ],

    /*
     * OpenAPI specification settings.
     */
    'openapi' => [
        'enabled' => true,
        'servers' => [
            [
                'url' => env('APP_URL', 'http://localhost:8000'),
                'description' => 'Default server',
            ],
        ],
    ],
];
