# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Quick Start Commands

### Development with Docker (Recommended)
```bash
docker-compose up --build
```
This starts both the PostgreSQL database and the API server. Migrations and seeding run automatically on startup. API available at http://localhost:3000.

### Local Development
```bash
npm install                 # Install dependencies
npm run db:migrate         # Run database migrations
npm run db:seed            # Seed database with Pokémon data
npm start                  # Start server (production)
npm run dev                # Start with auto-reload (development)
```

### Database Management
```bash
npm run db:migrate         # Apply database schema
npm run db:seed            # Populate Pokemon table with initial data
```

## Architecture Overview

This is a Node.js/Express REST API following a **layered architecture with true dependency injection**. The codebase enforces strict separation of concerns across three main layers:

### Layer Structure
```
API Layer (src/api/)           ← HTTP interface, routes, middleware
    ↓
Service Layer (src/services/)  ← Business logic, validation
    ↓
Data Layer (src/data/)         ← Database operations, repositories
```

### Key Architectural Patterns

**Dependency Injection**: All components receive their dependencies via constructor injection, not through direct imports. The `src/container.js` file acts as the DI container, wiring up all dependencies in the correct order.

**Dependency Flow**: 
- Routes receive services via factory functions
- Services receive repositories via constructors
- Repositories receive the database instance via constructors
- Middleware receives services/repositories via factory functions
- Never skip layers (e.g., routes should not directly call repositories)

**Error Handling**: Custom error classes in `src/utils/errors.js` (ValidationError, UnauthorizedError, NotFoundError, ConflictError) are thrown throughout the application and caught by centralized error middleware in `src/api/middleware/errorMiddleware.js`.

**Authentication Flow**: JWT-based authentication where:
1. Login/register returns a JWT token
2. Protected routes use `authenticate` middleware (from `src/api/middleware/authMiddleware.js`)
3. Middleware verifies token and attaches `req.user` object
4. Services can access user context via `req.user`

### Database Connection
The `src/data/db.js` file exports a singleton Database class with a connection pool. This instance is injected into repositories via the DI container.

### Dependency Injection Container
The `src/container.js` file is the central place where all dependencies are wired together:
1. Database instance is created
2. Repositories are instantiated with db
3. Services are instantiated with repositories
4. All configured instances are exported for use in `index.js`

When adding new components, update the container to include them in the dependency graph.

## Development Guidelines

### When Adding New Features

1. **New Entity/Resource**: Create in this order:
   - Repository in `src/data/repositories/` (database operations)
   - Service in `src/services/` (business logic)
   - Routes in `src/api/routes/` (HTTP endpoints)
   - Register routes in `src/index.js`

2. **Database Changes**: Modify `src/data/migrate.js` to add/alter tables. The app runs migrations on Docker startup automatically.

3. **Authentication**: 
   - Use `authenticate` middleware from `src/api/middleware/authMiddleware.js` for protected routes
   - Access current user via `req.user` in route handlers
   - Throw `UnauthorizedError` for auth failures

4. **Error Handling**: 
   - Throw custom errors (ValidationError, NotFoundError, etc.) from `src/utils/errors.js`
   - Do NOT catch errors in routes/services unless handling them specifically
   - Let error middleware handle operational errors

### Code Patterns

**Repository Pattern**:
```javascript
class ExampleRepository {
  constructor(db) {
    this.db = db;
  }

  async findById(id) {
    const result = await this.db.query('SELECT * FROM table WHERE id = $1', [id]);
    return result.rows[0];
  }
}
module.exports = ExampleRepository;
```

**Service Pattern**:
```javascript
const { ValidationError } = require('../utils/errors');

class ExampleService {
  constructor(exampleRepository) {
    this.exampleRepository = exampleRepository;
  }

  async doSomething(param) {
    if (!param) throw new ValidationError('Param required');
    return await this.exampleRepository.findById(param);
  }
}
module.exports = ExampleService;
```

**Route Pattern**:
```javascript
const express = require('express');

function createExampleRoutes(exampleService, authenticate) {
  const router = express.Router();

  router.get('/:id', authenticate, async (req, res, next) => {
    try {
      const result = await exampleService.doSomething(req.params.id);
      res.json(result);
    } catch (error) {
      next(error);
    }
  });

  return router;
}
module.exports = createExampleRoutes;
```

## Environment Configuration

Environment variables are defined in `.env` (local) or configured in `docker-compose.yml` (Docker):

**Required variables**:
- `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` - PostgreSQL connection
- `JWT_SECRET` - Secret key for signing JWTs (must be changed in production)
- `JWT_EXPIRES_IN` - Token expiration (e.g., "24h", "7d")
- `PORT` - Server port (default: 3000)
- `NODE_ENV` - "development" or "production"

Copy `.env.example` to `.env` for local development.

## API Testing

The API uses JWT Bearer token authentication for protected endpoints:

```bash
# Register and get token
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"ash@pokemon.com","password":"pikachu123"}'

# Use token in subsequent requests
curl http://localhost:3000/api/pokemon \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

Health check endpoint (no auth required):
```bash
curl http://localhost:3000/health
```

## Database Schema Notes

**Three main tables**:
- `users` - User accounts (id, email, password_hash, created_at)
- `pokemon` - Pokémon master data (seeded from `src/data/pokemon.json`)
- `owned_pokemon` - Many-to-many relationship tracking which users own which Pokémon (user_id, pokemon_id)

The `owned_pokemon` table has a composite primary key on `(user_id, pokemon_id)` to prevent duplicate ownership.

## Logging

Winston logger (`src/utils/logger.js`) is used throughout. Log levels:
- `info` - Normal operations (requests, server start)
- `error` - Errors and exceptions
- `debug` - Database query details (query text, duration, row count)
