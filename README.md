# Pokédex API

A RESTful API backend for a Pokédex application with user authentication, Pokémon browsing, and collection tracking.

## Tech Stack

- **Runtime**: Node.js 18
- **Framework**: Express.js
- **Database**: PostgreSQL 16
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcryptjs
- **Logging**: Winston
- **Containerization**: Docker & Docker Compose

## Setup and Run Instructions

### Prerequisites

- Docker and Docker Compose (recommended)
- Node.js 18+ (for local development without Docker)
- PostgreSQL 16 (if running locally without Docker)

### Option 1: Run with Docker (Recommended)

1. **Create `.env` file from template:**
```bash
cp .env.example .env
# Optionally edit .env to customize ports or credentials
```

2. **Start all services:**
```bash
docker compose up --build
```

This single command will:
- Start PostgreSQL database
- Start API server
- Run database migrations automatically
- Seed Pokémon data automatically

**Ports (configurable via .env):**
- API Server: `http://localhost:3000` (or `${PORT}`)
- PostgreSQL: `localhost:5432` (or `${DB_PORT}`)

**Stop services:**
```bash
docker compose down
```

**Stop and remove volumes (clean slate):**
```bash
docker compose down -v
```

### Option 2: Run Locally

1. **Install dependencies:**
```bash
npm install
```

2. **Set up environment variables:**
```bash
cp .env.example .env
# Edit .env with your PostgreSQL credentials
```

3. **Run database migrations:**
```bash
npm run db:migrate
```

4. **Seed the database with Pokémon data:**
```bash
npm run db:seed
```

5. **Start the server:**
```bash
npm start           # Production mode
npm run dev         # Development mode (with auto-reload)
```

**Default Port:** `3000`

### Available Scripts

- `npm start` - Start the server in production mode
- `npm run dev` - Start with nodemon for development
- `npm run db:migrate` - Run database migrations
- `npm run db:seed` - Seed database with Pokémon data

## Environment Variables

The application uses environment variables for configuration. Both Docker Compose and local development read from the `.env` file.

**Setup:**
```bash
cp .env.example .env
```

**Configuration (.env):**

```bash
# Server Configuration
PORT=3000
NODE_ENV=development

# Database Configuration
DB_HOST=db                 # Use 'db' for Docker, 'localhost' for local
DB_PORT=5432
DB_USER=pokemon
DB_PASSWORD=pokemon
DB_NAME=pokedex

# JWT Configuration
JWT_SECRET=dev-secret-key-change-in-production
JWT_EXPIRES_IN=24h         # Token expiration (e.g., '7d', '30m')
```

**Important Notes:**
- ⚠️ Change `JWT_SECRET` in production environments
- Docker Compose automatically reads `.env` from the project root
- For local development, change `DB_HOST` from `db` to `localhost`

## Architecture Overview

### Layered Architecture with Dependency Injection

The application follows a strict **3-layer architecture** with **true dependency injection**:

```
┌─────────────────────────────────────┐
│   API Layer (src/api/)              │  ← HTTP interface
│   • Routes (Express routers)        │
│   • Middleware (auth, errors)       │
└─────────────────┬───────────────────┘
                  │ calls
                  ▼
┌─────────────────────────────────────┐
│   Service Layer (src/services/)     │  ← Business logic
│   • AuthService                     │
│   • PokemonService                  │
│   • CollectionService               │
└─────────────────┬───────────────────┘
                  │ calls
                  ▼
┌─────────────────────────────────────┐
│   Data Layer (src/data/)            │  ← Database operations
│   • Repositories                    │
│   • Database connection pool        │
└─────────────────────────────────────┘
```

### Dependency Injection Pattern

All dependencies are injected via **constructor injection**:

- **Repositories** receive the database instance
- **Services** receive repositories
- **Routes** receive services and middleware
- **Middleware** receives services/repositories

The `src/container.js` file acts as the **DI container**, wiring all dependencies:

```javascript
// container.js creates and exports configured instances
const userRepository = new UserRepository(db);
const authService = new AuthService(userRepository);
const authRoutes = createAuthRoutes(authService);
```

**Benefits:**
- ✅ Loose coupling between layers
- ✅ Easy to test (mock dependencies)
- ✅ Clear dependency graph
- ✅ Flexible to swap implementations

### Data Flow

```
1. HTTP Request → Route Handler
2. Route Handler → Service (business logic)
3. Service → Repository (data access)
4. Repository → Database (PostgreSQL)
5. Response flows back through layers
```

**Key Rules:**
- Never skip layers (e.g., routes cannot directly call repositories)
- Each layer only knows about the layer below it
- Dependencies flow downward only

## API Contracts

### Authentication

#### Register a new user
```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "ash@pokemon.com",
  "password": "pikachu123"
}
```

**Response:**
```json
{
  "user": {
    "id": 1,
    "email": "ash@pokemon.com"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "ash@pokemon.com",
  "password": "pikachu123"
}
```

**Response:**
```json
{
  "user": {
    "id": 1,
    "email": "ash@pokemon.com"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### Pokémon

#### List Pokémon (with pagination and filtering)
```http
GET /api/pokemon?page=1&limit=20&name=char&type=fire
Authorization: Bearer <token>
```

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 20, max: 100)
- `name` (optional): Filter by name (partial match)
- `type` (optional): Filter by type

**Response:**
```json
{
  "data": [
    {
      "id": 4,
      "name": "Charmander",
      "type1": "Fire",
      "type2": null,
      "hp": 39,
      "attack": 52,
      "defense": 43,
      ...
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 150,
    "totalPages": 8
  }
}
```

#### Get Pokémon by ID
```http
GET /api/pokemon/25
Authorization: Bearer <token>
```

**Response:**
```json
{
  "id": 25,
  "name": "Pikachu",
  "type1": "Electric",
  "type2": null,
  "hp": 35,
  "attack": 55,
  "defense": 40,
  ...
}
```

### User Collection

#### Get user's collection
```http
GET /api/collection?page=1&limit=20
Authorization: Bearer <token>
```

**Response:**
```json
{
  "data": [
    {
      "id": 25,
      "name": "Pikachu",
      "type1": "Electric",
      "type2": null,
      ...
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 5,
    "totalPages": 1
  }
}
```

#### Add Pokémon to collection
```http
POST /api/collection
Authorization: Bearer <token>
Content-Type: application/json

{
  "pokemon_id": 25
}
```

**Response:**
```json
{
  "id": 25,
  "name": "Pikachu",
  "type1": "Electric",
  "type2": null,
  ...
}
```

#### Remove Pokémon from collection
```http
DELETE /api/collection/25
Authorization: Bearer <token>
```

**Response:**
```json
{
  "message": "Pokemon removed from collection"
}
```

## Error Handling

The API returns consistent error responses:

```json
{
  "error": {
    "message": "Resource not found",
    "statusCode": 404
  }
}
```

**Common Status Codes:**
- `200` - Success
- `201` - Created
- `400` - Bad Request (validation error)
- `401` - Unauthorized (invalid or missing token)
- `404` - Not Found
- `409` - Conflict (duplicate resource)
- `500` - Internal Server Error

## Database Schema

### Users Table
```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Pokemon Table
```sql
CREATE TABLE pokemon (
  id INTEGER PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  type1 VARCHAR(50) NOT NULL,
  type2 VARCHAR(50),
  total INTEGER,
  hp INTEGER,
  attack INTEGER,
  defense INTEGER,
  sp_atk INTEGER,
  sp_def INTEGER,
  speed INTEGER,
  generation INTEGER,
  legendary BOOLEAN DEFAULT FALSE
);
```

### Owned Pokemon Table
```sql
CREATE TABLE owned_pokemon (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  pokemon_id INTEGER NOT NULL REFERENCES pokemon(id) ON DELETE CASCADE,
  PRIMARY KEY(user_id, pokemon_id)
);
```

## Development

### Project Structure
```
pokedex-api/
├── src/
│   ├── api/
│   │   ├── middleware/
│   │   │   ├── authMiddleware.js
│   │   │   └── errorMiddleware.js
│   │   └── routes/
│   │       ├── authRoutes.js
│   │       ├── pokemonRoutes.js
│   │       └── collectionRoutes.js
│   ├── data/
│   │   ├── repositories/
│   │   │   ├── userRepository.js
│   │   │   ├── pokemonRepository.js
│   │   │   └── userPokemonRepository.js
│   │   ├── db.js
│   │   ├── migrate.js
│   │   ├── seed.js
│   │   └── pokemon.json
│   ├── services/
│   │   ├── authService.js
│   │   ├── pokemonService.js
│   │   └── collectionService.js
│   ├── utils/
│   │   ├── logger.js
│   │   └── errors.js
│   └── index.js
├── .env
├── .env.example
├── .gitignore
├── Dockerfile
├── docker-compose.yml
├── package.json
└── README.md
```

### Environment Variables

- `PORT`: Server port (default: 3000)
- `NODE_ENV`: Environment mode (development/production)
- `DB_HOST`: PostgreSQL host
- `DB_PORT`: PostgreSQL port
- `DB_USER`: PostgreSQL username
- `DB_PASSWORD`: PostgreSQL password
- `DB_NAME`: PostgreSQL database name
- `JWT_SECRET`: Secret key for JWT signing
- `JWT_EXPIRES_IN`: JWT expiration time

## Key Design Decisions and Trade-offs

### 1. Dependency Injection via Constructor Injection

**Decision:** Use constructor injection with a central DI container instead of singleton pattern.

**Benefits:**
- Explicit dependencies make the architecture clear
- Easy to test components in isolation with mocks
- Loose coupling enables swapping implementations
- No hidden dependencies or circular dependency issues

**Trade-offs:**
- More boilerplate code (factory functions, container setup)
- Slightly more complex initial setup
- Requires understanding of DI pattern

**Alternative Considered:** Singleton pattern with direct imports (simpler but tightly coupled, hard to test).

---

### 2. Layered Architecture (API → Service → Repository)

**Decision:** Strict 3-layer architecture with no layer skipping.

**Benefits:**
- Clear separation of concerns
- Business logic isolated in services (reusable)
- Easy to add new features following consistent patterns
- Database logic centralized in repositories

**Trade-offs:**
- Can feel over-engineered for simple CRUD operations
- More files and indirection
- May require passing data through multiple layers

**Alternative Considered:** Flat structure with routes directly calling database (simpler but harder to maintain at scale).

---

### 3. JWT-based Stateless Authentication

**Decision:** Use JWT tokens for authentication instead of sessions.

**Benefits:**
- Stateless - no server-side session storage needed
- Scalable - works across multiple server instances
- Mobile-friendly - easy to use in mobile apps
- Standard approach for REST APIs

**Trade-offs:**
- Cannot revoke tokens before expiration
- Tokens can become large with many claims
- Need secure secret management

**Alternative Considered:** Session-based auth (more control over sessions but requires session store like Redis).

---

### 4. Email-based Authentication (No Username)

**Decision:** Use email as the primary identifier instead of username.

**Benefits:**
- Simpler schema (one unique identifier)
- Email required for password reset anyway
- Follows modern auth patterns
- One less field to validate/manage

**Trade-offs:**
- Users cannot have multiple accounts with same email
- No display name separate from email
- Privacy concerns (email visible in user object)

**Alternative Considered:** Username + email (more flexibility but added complexity).

---

### 5. Composite Primary Key for owned_pokemon

**Decision:** Use `(user_id, pokemon_id)` as composite primary key instead of separate `id` field.

**Benefits:**
- Enforces uniqueness constraint at database level
- Simpler schema (no auto-increment ID needed)
- More efficient for lookups (indexed by nature)
- Clearly represents the relationship

**Trade-offs:**
- Cannot reference this relationship by single ID
- Slightly more complex queries in some cases
- Less familiar to developers used to surrogate keys

**Alternative Considered:** Auto-increment ID + unique constraint (more flexible but redundant).

---

### 6. No Timestamp on owned_pokemon

**Decision:** Removed `caught_at` timestamp from the ownership relationship.

**Benefits:**
- Simpler minimal schema
- Reduces storage
- Meets exact requirements
- Fewer fields to maintain

**Trade-offs:**
- Cannot track when user acquired Pokémon
- Cannot sort collection by acquisition date
- Lost audit trail

**Alternative Considered:** Include timestamp (useful but not required per spec).

---

### 7. Custom Error Classes with Centralized Handler

**Decision:** Use custom error classes (ValidationError, UnauthorizedError, etc.) caught by centralized middleware.

**Benefits:**
- Consistent error responses across API
- Easy to add new error types
- Clean separation of error handling
- Type-safe error handling

**Trade-offs:**
- Need to define error classes upfront
- Must remember to use `next(error)` in routes
- Can't easily add context to errors inline

**Alternative Considered:** Manual error responses in routes (simpler but inconsistent).

---

### 8. Schema-on-Startup with Migration Script

**Decision:** Run migrations automatically on server startup instead of using migration tools like Knex/Sequelize.

**Benefits:**
- Simpler setup (no migration framework)
- Works well for single-database deployment
- Easy to understand (plain SQL)
- No migration versioning complexity

**Trade-offs:**
- No rollback capability
- Cannot track migration history
- Harder to manage in production with zero-downtime deploys
- Manual schema changes required

**Alternative Considered:** Migration framework (more robust but heavier dependency).

---

### 9. PostgreSQL Connection Pool Singleton

**Decision:** Use a single shared connection pool for all database operations.

**Benefits:**
- Efficient resource usage
- Simple to configure
- Standard pattern for Node.js + PostgreSQL
- Automatic connection reuse

**Trade-offs:**
- Shared pool can become bottleneck under high load
- All queries share same pool limits
- Need to tune pool size for workload

**Alternative Considered:** Multiple pools per use case (over-engineered for this scale).

---

### 10. Winston for Logging

**Decision:** Use Winston for structured logging instead of console.log.

**Benefits:**
- Structured log levels (info, error, debug)
- Easy to add transports (file, external services)
- Production-ready
- Timestamps and formatting

**Trade-offs:**
- Additional dependency
- Configuration overhead
- Overkill for very simple apps

**Alternative Considered:** Console.log (simpler but not production-ready).

## License

MIT
