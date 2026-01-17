.PHONY: setup up down logs migrate seed reset-db test lint clean help

# Default target
help:
	@echo "SecretVault Development Commands"
	@echo ""
	@echo "Setup:"
	@echo "  make setup      - Run initial setup (generates keys, creates .env files)"
	@echo ""
	@echo "Docker:"
	@echo "  make up         - Start all services"
	@echo "  make down       - Stop all services"
	@echo "  make logs       - Follow logs from all services"
	@echo "  make logs-api   - Follow logs from API service only"
	@echo ""
	@echo "Database:"
	@echo "  make migrate    - Run database migrations"
	@echo "  make seed       - Seed database with sample data"
	@echo "  make reset-db   - Reset database (down -v, up, migrate)"
	@echo ""
	@echo "Testing:"
	@echo "  make test       - Run all tests"
	@echo "  make test-back  - Run backend tests only"
	@echo "  make test-front - Run frontend tests only"
	@echo ""
	@echo "Code Quality:"
	@echo "  make lint       - Run linters (ruff + eslint)"
	@echo "  make format     - Run formatters"
	@echo ""
	@echo "Cleanup:"
	@echo "  make clean      - Remove volumes and generated files"

# Setup
setup:
	./scripts/setup-dev.sh

# Docker commands
up:
	docker compose up -d

down:
	docker compose down

logs:
	docker compose logs -f

logs-api:
	docker compose logs -f api

# Database commands
migrate:
	docker compose exec api alembic upgrade head

seed:
	docker compose exec api python alembic/seed.py

reset-db:
	docker compose down -v
	docker compose up -d
	@echo "Waiting for database to be ready..."
	@sleep 5
	docker compose exec api alembic upgrade head

# Testing
test: test-back test-front

test-back:
	docker compose exec api pytest

test-front:
	docker compose exec frontend npm test

# Code quality
lint:
	docker compose exec api ruff check .
	docker compose exec frontend npm run lint

format:
	docker compose exec api ruff format .
	docker compose exec frontend npm run format

# Cleanup
clean:
	docker compose down -v
	rm -f .keys.local
	rm -f backend/.env.local
	rm -f frontend/.env.local
