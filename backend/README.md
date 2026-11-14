# DOT Backend

A modern, production-ready backend API built with Express, TypeScript, SQLite (via Drizzle ORM), featuring clean architecture with OOP principles, comprehensive testing, and API documentation.

## Features

- **Express.js** with TypeScript - Fast, minimalist web framework
- **Drizzle ORM** - Type-safe SQL query builder with migrations
- **SQLite** - Lightweight, file-based database (easily swappable)
- **Clean Architecture** - Separation of concerns with entities, ports, services, adapters
- **Dependency Injection** - InversifyJS for loose coupling
- **DTOs with Validation** - Class-validator + Zod for input/output validation
- **Factories** - Centralized object creation logic
- **Request Logging** - Pino structured logging with pretty printing
- **Health Checks** - Database connectivity verification
- **Swagger/OpenAPI** - Interactive API documentation
- **Rate Limiting** - Express-rate-limit protection
- **Security** - Helmet, CORS, compression middleware
- **Comprehensive Testing** - Unit + Integration tests with Vitest
- **Load Testing** - Autocannon for performance benchmarking
- **Docker Support** - Multi-stage builds, docker-compose
- **Makefile** - Simplified command execution

## Project Structure

```
src/
├── core/
│   ├── entities/          # Domain entities (User)
│   ├── ports/             # Repository interfaces
│   ├── services/          # Business logic
│   ├── dtos/              # Data Transfer Objects (input/output)
│   └── factories/         # Object creation factories
├── adapters/
│   ├── drizzle/           # Database implementation
│   │   ├── schema.ts      # Drizzle schema definitions
│   │   ├── connection.ts  # Database connection
│   │   ├── migrate.ts     # Migration runner
│   │   ├── seed.ts        # Database seeding
│   │   └── user.repository.ts  # User repository impl
│   └── swagger/           # Swagger generation
├── config/
│   ├── container.ts       # DI container setup
│   ├── types.ts           # Injection tokens
│   └── env.ts             # Environment configuration
├── middleware/
│   ├── logger.middleware.ts      # Request logging
│   ├── error.middleware.ts       # Error handling
│   └── validation.middleware.ts  # DTO validation
├── routes/
│   └── user.routes.ts     # User API routes
├── tests/
│   ├── unit/              # Unit tests
│   ├── integration/       # Integration tests
│   └── load/              # Load tests
└── index.ts               # Application entry point
```

## Quick Start

### Prerequisites

- Node.js 20+
- pnpm (or npm/yarn)

### Installation

```bash
# Install dependencies
make install

# Or manually
pnpm install
```

### Development

```bash
# Start development server with hot reload
make dev

# Or manually
pnpm dev
```

The server will start at `http://localhost:3000`
Swagger docs at `http://localhost:3000/api-docs`

### Database

```bash
# Generate migrations from schema changes
make db-generate

# Run migrations
make db-migrate

# Push schema directly (dev only)
make db-push

# Open Drizzle Studio
make db-studio

# Seed with test data
make db-seed
```

### Testing

```bash
# Run all tests
make test

# Run unit tests only
make test-unit

# Run integration tests only
make test-integration

# Run with coverage
make test-coverage

# Run load tests (requires running server)
make load-test
```

### Docker

```bash
# Build and start containers
make docker-up

# View logs
make docker-logs

# Stop containers
make docker-down

# Build images
make docker-build

# Run tests in Docker
make docker-test
```

### Production Build

```bash
# Build TypeScript
make build

# Start production server
make start
```

## API Endpoints

### Health Check
- `GET /api/health` - Service health status

### Users
- `POST /api/users` - Create user
- `GET /api/users` - List users (pagination, search)
- `GET /api/users/:id` - Get user by ID
- `PATCH /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

## Request/Response Examples

### Create User
```bash
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"email": "john@example.com", "name": "John Doe", "password": "secure123"}'
```

Response (201):
```json
{
  "id": "clx123abc",
  "email": "john@example.com",
  "name": "John Doe",
  "createdAt": "2024-01-15T10:30:00.000Z",
  "updatedAt": "2024-01-15T10:30:00.000Z"
}
```

### List Users
```bash
curl "http://localhost:3000/api/users?page=1&limit=10&search=john"
```

Response (200):
```json
{
  "data": [...],
  "page": 1,
  "limit": 10,
  "total": 100,
  "totalPages": 10
}
```

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| NODE_ENV | development | Environment mode |
| PORT | 3000 | Server port |
| HOST | localhost | Server host |
| DB_PATH | ./data/dot-backend.db | SQLite database path |
| LOG_LEVEL | info | Log level (debug, info, warn, error) |
| SWAGGER_PATH | /api-docs | Swagger UI path |
| RATE_LIMIT_WINDOW_MS | 900000 | Rate limit window (ms) |
| RATE_LIMIT_MAX_REQUESTS | 100 | Max requests per window |
| CORS_ORIGIN | * | CORS allowed origin |

## Architecture Decisions

### Clean Architecture Layers

1. **Entities** - Pure domain objects with business logic
2. **Ports** - Interfaces defining contracts (Repository, Service)
3. **Services** - Business logic implementation
4. **Adapters** - External implementations (Database, HTTP, etc.)
4. **Factories** - Object creation and transformation

### DTOs

- **Input DTOs** - Validate incoming data (class-validator + Zod)
- **Output DTOs** - Shape API responses (class-transformer)
- **Query/Params DTOs** - Validate URL parameters and query strings

### Dependency Injection

Uses InversifyJS for runtime DI, enabling:
- Easy testing with mocks
- Loose coupling between layers
- Singleton/scoped lifecycles

## Load Testing

Run load tests against a running server:

```bash
# Start server in background
pnpm start &

# Run load test
make load-test

# Or with custom parameters
LOAD_TEST_CONNECTIONS=200 LOAD_TEST_DURATION=60 pnpm load-test
```

## License

MIT