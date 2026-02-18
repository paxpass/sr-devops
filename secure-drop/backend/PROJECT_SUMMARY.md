# Secure Drop - Laravel Backend Project Summary

## Project Structure

```
secure-drop/backend/
├── app/
│   ├── Console/              # Artisan commands
│   ├── Http/
│   │   ├── Controllers/Api/
│   │   │   ├── HealthController.php    ✅ Health check endpoint
│   │   │   └── SecretController.php    ✅ Secret CRUD operations
│   │   ├── Middleware/                  # HTTP middleware
│   │   ├── Requests/
│   │   │   └── StoreSecretRequest.php  ✅ Request validation
│   │   └── Resources/
│   │       └── SecretResource.php      ✅ API response transformation
│   ├── Models/
│   │   └── Secret.php                  ✅ Secret model with encryption
│   ├── Providers/                       # Service providers
│   ├── Repositories/
│   │   └── SecretRepository.php        ✅ Data access layer
│   ├── Services/
│   │   └── SecretService.php           ✅ Business logic layer
│   └── Traits/
│       └── ApiResponse.php             ✅ Response formatting trait
├── bootstrap/
│   └── app.php                          ✅ Application configuration
├── config/
│   ├── app.php
│   ├── database.php
│   ├── cors.php                         ✅ CORS configuration (CREATED)
│   └── scribe.php
├── database/
│   ├── database.sqlite                  ✅ SQLite database (CREATED)
│   └── migrations/
│       └── 2024_02_17_000000_create_secrets_table.php  ✅ Schema
├── routes/
│   └── api.php                          ✅ API routes with v1 prefix
├── tests/
│   ├── Feature/
│   │   └── SecretApiTest.php           ✅ API feature tests (CREATED)
│   ├── Unit/
│   │   └── SecretServiceTest.php       ✅ Service unit tests (CREATED)
│   └── TestCase.php                     ✅ Base test class (CREATED)
├── .env                                 ✅ Environment configuration
├── .env.example
├── composer.json                        ✅ Dependencies
├── phpunit.xml                          ✅ Test configuration
└── README.md
```

## Burn-on-Read Implementation Details

The secret sharing system implements a secure "burn-on-read" mechanism:

### Flow Diagram
```
User creates secret with text, TTL, and max_views
    ↓
[SecretService.createSecret()]
    ├─ Encrypts text using Laravel Crypt::encryptString()
    ├─ Stores encrypted_text in database
    ├─ Sets remaining_views = max_views
    └─ Sets expires_at if TTL provided
    ↓
Share secret ID with recipient
    ↓
Recipient calls GET /api/v1/secrets/{id}
    ↓
[SecretService.getSecret()]
    ├─ Find secret by ID (404 if not found)
    ├─ Check if expires_at has passed (410 if expired, delete)
    ├─ Check if remaining_views <= 0 (410 if exhausted, delete)
    ├─ Decrypt encrypted_text using Crypt::decryptString()
    ├─ Decrement remaining_views
    ├─ Delete secret if remaining_views <= 0
    └─ Return decrypted text
```

### Database Schema
```sql
CREATE TABLE secrets (
    id              CHAR(36) PRIMARY KEY,           -- UUID
    encrypted_text  LONGTEXT NOT NULL,              -- AES-256-CBC encrypted
    max_views       INT DEFAULT 1,                  -- Original max views
    remaining_views INT DEFAULT 1,                  -- Decremented on each view
    expires_at      TIMESTAMP NULL,                 -- Optional expiration
    created_at      TIMESTAMP DEFAULT CURRENT,     -- Creation time
    updated_at      TIMESTAMP DEFAULT CURRENT,     -- Last update
    
    INDEX idx_expires_at (expires_at),             -- For cleanup queries
    INDEX idx_created_at (created_at)              -- For sorting
)
```

## API Endpoints

### 1. Create Secret
```
POST /api/v1/secrets
Content-Type: application/json

Request Body:
{
  "text": "Secret message",           // required, string, max 10000
  "ttlSeconds": 3600,               // optional, int, 1-2592000
  "maxViews": 1                     // optional, int, 1-100 (default: 1)
}

Success Response (201):
{
  "success": true,
  "message": "Secret created successfully",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "expiresAt": "2026-02-17T13:51:30Z",
    "remainingViews": 1,
    "maxViews": 1
  }
}

Validation Error (422):
{
  "success": false,
  "message": "Validation failed",
  "code": 422,
  "details": {
    "text": ["The text field is required."]
  }
}
```

### 2. Retrieve & Decrypt Secret
```
GET /api/v1/secrets/{id}

Success Response (200):
{
  "success": true,
  "message": null,
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "text": "Secret message",
    "remainingViews": 0,
    "maxViews": 1,
    "expiresAt": "2026-02-17T13:51:30Z"
  }
}

Not Found (404):
{
  "success": false,
  "message": "Secret not found",
  "code": 404
}

Expired or Exhausted (410):
{
  "success": false,
  "message": "Secret has expired",
  "code": 410
}
```

### 3. Health Check
```
GET /api/health

Response (200):
{
  "success": true,
  "message": "API is healthy",
  "data": {
    "status": "ok",
    "timestamp": "2026-02-17T12:51:30Z"
  }
}
```

## Encryption Details

- **Algorithm**: AES-256-CBC
- **Key Source**: `APP_KEY` from `.env`
- **Encryption Method**: `Crypt::encryptString($plainText)`
- **Decryption Method**: `Crypt::decryptString($encryptedText)`

All secrets are encrypted at rest in the database and only decrypted when requested.

## Validation Rules

### Text Field
- Required
- Must be a string
- Maximum 10,000 characters
- Custom message: "The secret text is required."

### TTL Seconds
- Optional
- Must be an integer
- Minimum 1 second
- Maximum 2,592,000 seconds (30 days)

### Max Views
- Optional (default: 1)
- Must be an integer
- Minimum 1 view
- Maximum 100 views

## Error Handling

All errors return JSON with consistent format:
```json
{
  "success": false,
  "message": "Error description",
  "code": 400,
  "details": {} // optional, for validation errors
}
```

HTTP Status Codes:
- `201` - Resource created
- `200` - Success
- `400` - Bad request
- `404` - Not found
- `410` - Gone (expired or exhausted)
- `422` - Validation failed
- `500` - Internal server error

## Testing

### Running Tests
```bash
# Run all tests
php artisan test

# Run specific test file
php artisan test tests/Feature/SecretApiTest.php

# Run with coverage
php artisan test --coverage

# Run in parallel
php artisan test --parallel
```

### Test Coverage
- 10+ feature tests for API endpoints
- 9+ unit tests for service layer
- Database transactions for isolation
- Proper assertions and error handling

## CORS Configuration

Configured in `/sessions/happy-wizardly-brown/secure-drop/backend/config/cors.php`:

```php
return [
    'paths' => ['api/*', 'sanctum/csrf-cookie'],
    'allowed_methods' => ['*'],
    'allowed_origins' => ['*'],  // For development
    'allowed_headers' => ['*'],
    'max_age' => 0,
    'supports_credentials' => false,
];
```

**Production Note**: Change `allowed_origins` to specific domains:
```php
'allowed_origins' => [
    'https://secure-drop-ui.localhost',
    'https://secure-drop.com',
],
```

## Composer Dependencies

**Core Framework**:
- `laravel/framework: ^11.0` - Laravel framework

**Development Tools**:
- `knuckleswtf/scribe: ^4.27` - API documentation generator
- `phpunit/phpunit: ^10.5` - Testing framework
- `laravel/tinker: ^2.8` - Interactive shell

**See `composer.json` for full list**

## Configuration Files

### .env
```
APP_NAME="Secure Drop"
APP_ENV=local
APP_KEY=                    # Generated by: php artisan key:generate
APP_DEBUG=true
APP_URL=http://localhost:8000

DB_CONNECTION=sqlite
DB_DATABASE=database/database.sqlite

MAIL_MAILER=log
SCRIBE_USE_ABSOLUTE_URLS=true
```

### Database Configuration
- **Type**: SQLite (lightweight, file-based)
- **File**: `/database/database.sqlite`
- **Index**: Expiration and creation time for efficient queries

## Development Workflow

1. **Setup**
   ```bash
   composer install
   php artisan key:generate
   touch database/database.sqlite
   php artisan migrate --force
   ```

2. **Development Server**
   ```bash
   php artisan serve
   # API available at http://localhost:8000/api/
   ```

3. **Testing**
   ```bash
   php artisan test
   ```

4. **Documentation**
   ```bash
   php artisan scribe:generate
   ```

5. **Cleanup (Manual)**
   ```bash
   # Delete expired secrets
   php artisan tinker
   >>> App\Repositories\SecretRepository::deleteExpiredSecrets()
   ```

## Security Considerations

1. **Encryption**: All secrets encrypted with AES-256-CBC
2. **Key Management**: Uses Laravel's `APP_KEY`
3. **No Logging**: Secrets are never logged
4. **Automatic Deletion**: Expired/exhausted secrets auto-delete
5. **CORS**: Restrict to frontend domain in production
6. **HTTPS**: Use in production only
7. **Rate Limiting**: Can be added via middleware if needed

## Future Enhancements

- Rate limiting on secret creation
- IP whitelisting for secret access
- Password-protected secrets
- Scheduled cleanup job for expired secrets
- Audit logging
- Admin dashboard for monitoring
- Metrics and analytics

## Support

For issues or questions about the API implementation, refer to:
- Laravel documentation: https://laravel.com/docs
- Scribe documentation: https://scribe.readthedocs.io
- This project README: `/sessions/happy-wizardly-brown/secure-drop/backend/README.md`
