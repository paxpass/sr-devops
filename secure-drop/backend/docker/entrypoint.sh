#!/bin/sh
set -e

echo "Starting Secure Drop API..."

# Ensure Laravel framework directories exist (volumes might be empty on first run)
echo "Ensuring directories exist..."
mkdir -p storage/framework/cache/data
mkdir -p storage/framework/sessions
mkdir -p storage/framework/views
mkdir -p storage/logs
mkdir -p bootstrap/cache
mkdir -p database

# Create database file if it doesn't exist
touch database/database.sqlite

# Set proper permissions
chmod -R 775 storage bootstrap/cache database 2>/dev/null || true

# Generate app key if not set
if [ -z "$APP_KEY" ] || [ "$APP_KEY" = "" ]; then
    echo "Generating application key..."
    php artisan key:generate --force
fi

# Run migrations
echo "Running database migrations..."
php artisan migrate --force

# Generate API documentation (optional, skip if it fails)
echo "Generating API documentation..."
php artisan scribe:generate --force 2>/dev/null || echo "Scribe generation skipped"

# Clear and cache configuration for production
php artisan config:cache
php artisan route:cache
# Skip view:cache for API-only apps without blade templates

echo "Application ready."

exec "$@"
