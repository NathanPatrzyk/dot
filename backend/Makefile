.PHONY: help install dev build start test test-unit test-integration test-coverage load-test \
	db-generate db-migrate db-push db-studio db-seed \
	docker-up docker-down docker-logs docker-build docker-test \
	swagger lint clean

help:
	@echo "DOT Backend - Available commands:"
	@echo ""
	@echo "Development:"
	@echo "  make install           Install dependencies"
	@echo "  make dev               Start development server with hot reload"
	@echo "  make build             Build TypeScript to JavaScript"
	@echo "  make start             Start production server"
	@echo ""
	@echo "Testing:"
	@echo "  make test              Run all tests"
	@echo "  make test-unit         Run unit tests only"
	@echo "  make test-integration  Run integration tests only"
	@echo "  make test-coverage     Run tests with coverage report"
	@echo "  make load-test         Run load test with autocannon"
	@echo ""
	@echo "Database:"
	@echo "  make db-generate       Generate Drizzle migrations"
	@echo "  make db-migrate        Run Drizzle migrations"
	@echo "  make db-push           Push schema changes to database"
	@echo "  make db-studio         Open Drizzle Studio"
	@echo "  make db-seed           Seed database with test data"
	@echo ""
	@echo "Docker:"
	@echo "  make docker-up         Start Docker containers"
	@echo "  make docker-down       Stop Docker containers"
	@echo "  make docker-logs       View Docker container logs"
	@echo "  make docker-build      Build Docker images"
	@echo "  make docker-test       Run tests in Docker"
	@echo ""
	@echo "Documentation:"
	@echo "  make swagger           Generate Swagger documentation"
	@echo ""
	@echo "Code Quality:"
	@echo "  make lint              Run ESLint"
	@echo ""
	@echo "Utility:"
	@echo "  make clean             Clean build artifacts"

install:
	pnpm install

dev:
	pnpm dev

build:
	pnpm build

start:
	pnpm start

test:
	pnpm test

test-unit:
	pnpm test:unit

test-integration:
	pnpm test:integration

test-coverage:
	pnpm test:coverage

load-test:
	pnpm load-test

db-generate:
	pnpm db:generate

db-migrate:
	pnpm db:migrate

db-push:
	pnpm db:push

db-studio:
	pnpm db:studio

db-seed:
	pnpm db:seed

docker-up:
	pnpm docker:up

docker-down:
	pnpm docker:down

docker-logs:
	pnpm docker:logs

docker-build:
	pnpm docker:build

docker-test:
	pnpm docker:up && pnpm docker:test

swagger:
	pnpm swagger

lint:
	pnpm lint

clean:
	rm -rf dist coverage .turbo