# Secure Drop

A robust, containerized "burn-on-read" secret sharing service. Users can submit sensitive text (passwords, API keys), receive a unique link, and share it. When the link is opened, the secret is shown once and then permanently deleted.

## Architecture

### Backend (Laravel 11)

- **Service-Repository Pattern**: Business logic in `SecretService`, database queries in `SecretRepository`, HTTP layer in `SecretController`.
- **Encryption at rest**: Secrets are encrypted using Laravel's `Crypt::encryptString()` (AES-256-CBC) before storage.
- **Non-sequential IDs**: UUIDs via Laravel's `HasUuids` trait.
- **Burn-on-read**: View counter decrements on each access; record is permanently deleted when exhausted.
- **TTL support**: Optional time-to-live; expired secrets are checked and deleted on access.
- **Consistent error responses**: All errors return `{success, message, code, details?}` via a shared `ApiResponse` trait.
- **API documentation**: Auto-generated via Scribe at `/docs`.

### Frontend (React + Vite + TypeScript)

- **React Query (TanStack Query)** for server state — no overly complex global state.
- **API client abstraction** (`lib/api.ts`) handles response unwrapping and typed error mapping.
- **Component architecture**: Presentational components (`SecretDisplay`, `ShareLink`, `ErrorState`, `LoadingState`) separated from page-level container components.
- **Security-conscious**: Secret text is never logged or persisted in localStorage. Only link metadata is stored for the Activity view.
- **A11y**: Proper ARIA labels, focus management after form submission, keyboard-accessible copy, `role="alert"` for errors.
- **Dark theme** for a professional, security-focused appearance.

### DevOps

- **Multi-stage Dockerfiles** for both API and frontend — minimal final images, non-root users.
- **Docker Compose multi-file strategy**: base (`docker-compose.yml`), local overrides (`docker-compose.override.yml`), production (`docker-compose.prod.yml`).
- **Traefik v3** reverse proxy with Docker label-based routing, CORS middleware, and health checks.
- **GitHub Actions CI/CD**: lint, test, Trivy security scan, build & push to GHCR, deploy via SSH.

## Quick Start (One Command)

### Prerequisites

- Docker & Docker Compose v2
- Make (optional, for convenience commands)

### Local Development

```bash
# Clone and start everything
git clone <repo-url> secure-drop && cd secure-drop
make up
# OR without Make:
docker compose up -d --build
```

Once running:

| Service          | URL                                |
|------------------|------------------------------------|
| Frontend         | http://secure-drop-ui.localhost     |
| API              | http://secure-drop.localhost        |
| API Docs         | http://secure-drop.localhost/docs   |
| Traefik Dashboard| http://localhost:8090               |

> **Note**: Add `127.0.0.1 secure-drop.localhost secure-drop-ui.localhost` to your `/etc/hosts` file (or `C:\Windows\System32\drivers\etc\hosts` on Windows).

### Production

```bash
# Copy and configure environment
cp .env.example .env
# Edit .env with your domain names, ACME email, APP_KEY, etc.

# Start in production mode
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build
```

## Project Structure

```
secure-drop/
├── backend/                  # Laravel 11 API
│   ├── app/
│   │   ├── Http/
│   │   │   ├── Controllers/Api/   # SecretController, HealthController
│   │   │   └── Requests/          # StoreSecretRequest (validation)
│   │   ├── Models/                # Secret (HasUuids, encryption)
│   │   ├── Repositories/          # SecretRepository (DB queries)
│   │   ├── Services/              # SecretService (business logic)
│   │   └── Traits/                # ApiResponse (consistent JSON)
│   ├── database/migrations/       # Secrets table
│   ├── docker/                    # Nginx, Supervisor, entrypoint
│   ├── tests/
│   │   ├── Feature/               # SecretApiTest (10 tests)
│   │   └── Unit/                  # SecretServiceTest (8 tests)
│   └── Dockerfile                 # Multi-stage PHP 8.3 + Nginx
├── frontend/                 # React + Vite + TypeScript
│   ├── src/
│   │   ├── components/            # UI components
│   │   ├── hooks/                 # useCreateSecret, useViewSecret, useActivityStorage
│   │   ├── lib/                   # API client abstraction
│   │   ├── pages/                 # CreatePage, ViewPage, ActivityPage
│   │   ├── services/              # secretService
│   │   └── types/                 # TypeScript interfaces
│   ├── docker/                    # Nginx config for SPA
│   └── Dockerfile                 # Multi-stage Node 20 + Nginx
├── .github/workflows/ci.yml # CI/CD pipeline
├── docker-compose.yml        # Base configuration
├── docker-compose.override.yml  # Local dev overrides
├── docker-compose.prod.yml   # Production overrides
└── Makefile                  # Convenience commands
```

## API Endpoints

### `POST /api/v1/secrets`

Create a new secret.

**Request:**
```json
{
  "text": "my-secret-password",
  "ttlSeconds": 3600,
  "maxViews": 1
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Secret created successfully",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "expiresAt": "2026-02-17T14:00:00+00:00",
    "remainingViews": 1,
    "maxViews": 1
  }
}
```

### `GET /api/v1/secrets/{id}`

Retrieve and decrypt a secret (burns on read).

**Response (200):**
```json
{
  "success": true,
  "message": null,
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "text": "my-secret-password",
    "remainingViews": 0,
    "maxViews": 1,
    "expiresAt": "2026-02-17T14:00:00+00:00"
  }
}
```

### `GET /api/health`

Health check endpoint.

## Traefik Configuration

Traefik is configured entirely via Docker labels (no static config files needed):

- **API routing**: `Host(\`secure-drop.localhost\`)` → port 8080 on the API container
- **Frontend routing**: `Host(\`secure-drop-ui.localhost\`)` → port 8080 on the frontend container
- **CORS middleware**: Applied via Traefik labels on the API service, allowing requests from the frontend domain
- **Health checks**: All services have Docker HEALTHCHECK instructions; `depends_on` with `condition: service_healthy` ensures readiness
- **Production**: TLS via Let's Encrypt ACME with HTTP challenge, HTTPS redirect middleware

## Frontend Containerization Decision

**Choice: Production-like static bundle served by Nginx.**

**Trade-offs:**
- **Pro**: Identical to production deployment — what you test is what you ship.
- **Pro**: Very fast serving (static files via Nginx), minimal resource usage.
- **Pro**: Simpler Traefik configuration (single port, no WebSocket proxying for HMR).
- **Con**: No hot module replacement — requires rebuild for frontend changes.
- **Mitigation**: Direct port access (`:3000`) is exposed in the override for debugging. For active frontend development, run `npm run dev` locally and point `VITE_API_URL` at the Traefik-proxied API.

## CI/CD Pipeline

The GitHub Actions workflow (`.github/workflows/ci.yml`) runs on push to `main`/`develop` and on PRs:

1. **Lint & Test** (parallel):
   - Backend: `pint --test` (code style) + `php artisan test` (unit + feature)
   - Frontend: `tsc --noEmit` (type check) + `npm test` (vitest)
2. **Security Scan**: Trivy scans both Docker images for CRITICAL/HIGH vulnerabilities
3. **Build & Push**: Builds production images and pushes to GHCR (main branch only)
4. **Deploy**: SSH into VPS, pulls latest images, restarts with production compose (main branch only)

### Required GitHub Secrets for Deployment

| Secret         | Description                    |
|----------------|--------------------------------|
| `VPS_HOST`     | VPS IP address or hostname     |
| `VPS_USER`     | SSH user on the VPS            |
| `VPS_SSH_KEY`  | Private SSH key for deployment |

### Required GitHub Variables (Optional)

| Variable        | Description                          |
|-----------------|--------------------------------------|
| `VITE_API_URL`  | Production API URL for frontend build|
| `VITE_UI_URL`   | Production UI URL for frontend build |

## Running Tests Locally

```bash
# Backend tests (inside Docker)
make test-backend

# Frontend tests
cd frontend && npm test

# All tests
make test
```

## Available Make Commands

```
make up              Start all services (local development)
make down            Stop all services
make prod            Start services in production mode
make test            Run all tests
make lint            Run all linters
make logs            Tail logs from all services
make clean           Remove all containers, volumes, and build cache
make status          Show status of all services
make shell-api       Open a shell in the API container
```
