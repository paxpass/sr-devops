# Secure Drop Backend

A production-quality Laravel 11 API for secure, anonymous secret sharing with end-to-end encryption.

## Features

- **Encrypted Storage**: Secrets are encrypted at rest using Laravel's encryption (AES-256-CBC)
- **Unique IDs**: Each secret gets a UUID for secure sharing
- **Time-to-Live (TTL)**: Optional expiration time for secrets
- **Burn-on-Read**: Secrets are automatically deleted after being viewed
- **View Limits**: Configurable maximum number of views (default: 1)
- **Service-Repository Pattern**: Clean architecture with separation of concerns
- **Comprehensive API Docs**: Auto-generated documentation with Scribe
- **Consistent Error Handling**: Standardized JSON error responses

## Architecture

### Service-Repository Pattern

The application follows a strict separation of concerns:

- **Models** (`app/Models/`): Database models with business logic helpers
- **Repositories** (`app/Repositories/`): Data access layer abstraction
- **Services** (`app/Services/`): Business logic layer (encryption, TTL, validation)
- **Controllers** (`app/Http/Controllers/`): HTTP request handling and response formatting
- **Requests** (`app/Http/Requests/`): Form request validation
- **Resources** (`app/Http/Resources/`): API response formatting
- **Traits** (`app/Traits/`): Reusable response utilities

## Installation

### Requirements

- PHP 8.2+
- Laravel 11
- SQLite (default) or any Laravel-supported database

### Setup

```bash
# Clone or navigate to the project
cd backend

# Install dependencies
composer install

# Generate application key (if not already set)
php artisan key:generate

# Create SQLite database file
touch database/database.sqlite

# Run migrations
php artisan migrate

# Generate API documentation
php artisan scribe:generate

# Start the server
php artisan serve
```

## API Endpoints

### Health Check

```http
GET /api/health
```

**Response** (200):
```json
{
  "success": true,
  "message": "API is healthy",
  "data": {
    "status": "ok",
    "timestamp": "2026-02-17T12:51:30Z"
  }
}
```

### Create Secret

```http
POST /api/v1/secrets
Content-Type: application/json

{
  "text": "This is my secret message",
  "ttlSeconds": 3600,
  "maxViews": 2
}
```

**Parameters**:
- `text` (string, required): Secret content (1-10000 characters)
- `ttlSeconds` (integer, optional): Expiration time in seconds (1-2592000, i.e., 30 days)
- `maxViews` (integer, optional): Maximum views allowed (1-100, default: 1)

**Response** (201):
```json
{
  "success": true,
  "message": "Secret created successfully",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "expiresAt": "2026-02-17T13:51:30Z",
    "remainingViews": 2,
    "maxViews": 2
  }
}
```

**Error Response** (422):
```json
{
  "success": false,
  "message": "Validation failed",
  "code": 422,
  "details": {
    "text": ["The text field is required."]
  }
}
```

### Retrieve Secret

```http
GET /api/v1/secrets/{id}
```

**Parameters**:
- `id` (string, required): UUID of the secret

**Response** (200):
```json
{
  "success": true,
  "message": null,
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "text": "This is my secret message",
    "remainingViews": 1,
    "maxViews": 2,
    "expiresAt": "2026-02-17T13:51:30Z"
  }
}
```

**Error Responses**:

404 - Secret Not Found:
```json
{
  "success": false,
  "message": "Secret not found",
  "code": 404
}
```

410 - Secret Expired or Exhausted:
```json
{
  "success": false,
  "message": "Secret has expired",
  "code": 410
}
```

## Behavior Details

### Burn-on-Read

When a secret is retrieved:
1. The `remaining_views` counter is decremented by 1
2. If `remaining_views` reaches 0, the secret is permanently deleted
3. The response includes the current state before deletion

### Time-to-Live (TTL)

- If `ttlSeconds` is provided, the secret is marked with an `expires_at` timestamp
- Expired secrets cannot be retrieved and are automatically deleted
- Returns 410 Gone status code when attempting to access expired secrets

### Error Handling

All API responses follow a consistent format:

**Success** (2xx):
```json
{
  "success": true,
  "message": "Optional message",
  "data": { /* response data */ }
}
```

**Error** (4xx/5xx):
```json
{
  "success": false,
  "message": "Error description",
  "code": 400,
  "details": { /* optional details */ }
}
```

## API Documentation

Full interactive API documentation is available at:

```
GET /docs
```

This includes:
- Endpoint descriptions
- Request/response examples
- Parameter documentation
- Error scenarios

## Configuration

### Environment Variables

Key configuration in `.env`:

```env
APP_NAME="Secure Drop"
APP_ENV=local
APP_KEY=base64:...
APP_DEBUG=true
APP_URL=http://localhost:8000

DB_CONNECTION=sqlite
DB_DATABASE=database/database.sqlite

SCRIBE_USE_ABSOLUTE_URLS=true
```

### Encryption

The application uses Laravel's built-in encryption system:

- **Cipher**: AES-256-CBC
- **Key**: Set in `APP_KEY` environment variable
- **Location**: Secrets are encrypted and stored in the `encrypted_text` column

## Database Schema

### Secrets Table

```sql
CREATE TABLE secrets (
    id UUID PRIMARY KEY,
    encrypted_text LONGTEXT NOT NULL,
    max_views INTEGER DEFAULT 1,
    remaining_views INTEGER DEFAULT 1,
    expires_at TIMESTAMP NULL,
    created_at TIMESTAMP,
    updated_at TIMESTAMP
);
```

**Indexes**:
- Primary key on `id`
- Index on `expires_at` for TTL queries
- Index on `created_at` for cleanup operations

## Development

### Running Tests

```bash
# Run all tests
php artisan test

# Run specific test file
php artisan test tests/Feature/SecretControllerTest.php
```

### Code Standards

The project uses PHP 8.2+ features:

- Strict types (`declare(strict_types=1);`)
- Named parameters
- Typed properties and return types
- Match expressions

### Artisan Commands

```bash
# View all routes
php artisan route:list

# Generate fresh migrations
php artisan migrate:fresh

# Refresh database and run seeders
php artisan migrate:refresh --seed

# Generate API documentation
php artisan scribe:generate
```

## CORS Configuration

CORS is configured for the API middleware. For production, configure your frontend URL in the appropriate middleware configuration.

## Security Considerations

1. **Encryption at Rest**: All secrets are encrypted before storage
2. **UUIDs**: Prevents enumeration attacks through sequential IDs
3. **Burn-on-Read**: Automatic deletion prevents unauthorized access after reading
4. **TTL**: Automatic expiration ensures secrets don't persist indefinitely
5. **Rate Limiting**: Implement rate limiting for production deployments

## Production Deployment

For production deployment:

1. Set `APP_ENV=production`
2. Set `APP_DEBUG=false`
3. Ensure `APP_KEY` is securely configured
4. Use a production database (MySQL, PostgreSQL)
5. Implement rate limiting and request throttling
6. Enable HTTPS/TLS
7. Set up proper logging and monitoring
8. Configure CORS for your frontend domain

## Support

For issues or questions, please refer to the [Laravel Documentation](https://laravel.com/docs/11.x) or contact the development team.

## License

MIT License
