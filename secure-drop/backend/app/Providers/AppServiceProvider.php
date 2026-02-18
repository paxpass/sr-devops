<?php

declare(strict_types=1);

namespace App\Providers;

use App\Repositories\SecretRepository;
use App\Services\SecretService;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        // Bind SecretRepository to SecretService
        $this->app->bind(SecretRepository::class, SecretRepository::class);
        $this->app->bind(SecretService::class, SecretService::class);
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        //
    }
}
