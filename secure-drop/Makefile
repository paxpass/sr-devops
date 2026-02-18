# =============================================================================
# Secure Drop — Makefile
# One-command setup for local development and production deployment.
# =============================================================================

.PHONY: help up down build logs dev prod clean test lint

# Default target
help: ## Show this help message
	@echo "Secure Drop — Available Commands:"
	@echo ""
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-20s\033[0m %s\n", $$1, $$2}'

# ---------------------------------------------------------------------------
# Local Development
# ---------------------------------------------------------------------------

up: ## Start all services (local development)
	docker compose up -d --build

dev: up ## Alias for 'up' — start local development

down: ## Stop all services
	docker compose down

build: ## Build all Docker images without starting
	docker compose build

logs: ## Tail logs from all services
	docker compose logs -f

logs-api: ## Tail logs from API service
	docker compose logs -f api

logs-frontend: ## Tail logs from Frontend service
	docker compose logs -f frontend

# ---------------------------------------------------------------------------
# Production
# ---------------------------------------------------------------------------

prod: ## Start services in production mode
	docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build

prod-down: ## Stop production services
	docker compose -f docker-compose.yml -f docker-compose.prod.yml down

# ---------------------------------------------------------------------------
# Testing
# ---------------------------------------------------------------------------

test: test-backend test-frontend ## Run all tests

test-backend: ## Run backend tests
	docker compose exec api php artisan test

test-frontend: ## Run frontend tests
	docker compose exec frontend sh -c "cd /app && npm test -- --run" || \
	cd frontend && npm test -- --run

lint: lint-backend lint-frontend ## Run all linters

lint-backend: ## Run backend linter (Pint)
	docker compose exec api vendor/bin/pint --test || \
	cd backend && vendor/bin/pint --test

lint-frontend: ## Run frontend linter (TypeScript)
	cd frontend && npx tsc --noEmit

# ---------------------------------------------------------------------------
# Utility
# ---------------------------------------------------------------------------

clean: ## Remove all containers, volumes, and build cache
	docker compose down -v --rmi local
	docker system prune -f

status: ## Show status of all services
	docker compose ps

shell-api: ## Open a shell in the API container
	docker compose exec api sh

shell-frontend: ## Open a shell in the Frontend container
	docker compose exec frontend sh
