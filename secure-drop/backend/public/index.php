<?php

declare(strict_types=1);

define('LARAVEL_START', microtime(true));

// Register the auto loader as early as possible, so that we can use the convenience
// functions. Resolve the application and route the incoming request.
require __DIR__.'/../vendor/autoload.php';

$app = require_once __DIR__.'/../bootstrap/app.php';

$kernel = $app->make(\Illuminate\Contracts\Http\Kernel::class);

$response = $kernel->handle(
    $request = \Illuminate\Http\Request::capture()
)->send();

$kernel->terminate($request, $response);
