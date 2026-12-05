# nodejs-clean-auth-api

A Node.js + Express REST API implementing **Register / Login with JWT auth**, **CORS**, and a **Clean Architecture** folder structure (domain → application → infrastructure → interfaces), backed by MongoDB (Mongoose).

## Architecture

Dependencies only point inward: `interfaces` and `infrastructure` depend on `application`, which depends on `domain`. The `domain` and `application` layers never import Express, Mongoose, bcrypt or jsonwebtoken directly — those live in `infrastructure`/`interfaces` and are wired together in one place, `src/config/container.js` (the composition root).

```
nodejs-clean-auth-api/
├── server.js                       # entry point: connect DB -> start HTTP server
├── src/
│   ├── app.js                      # Express app: CORS, helmet, routes, error handling
│   ├── config/
│   │   ├── env.js                  # reads & validates environment variables
│   │   └── container.js            # composition root / dependency injection
│   │
│   ├── domain/                     # enterprise business rules — no framework deps
│   │   ├── entities/User.js
│   │   ├── repositories/UserRepository.js   # interface/port
│   │   └── errors/AppError.js
│   │
│   ├── application/                # use cases — application-specific business rules
│   │   └── use-cases/auth/
│   │       ├── RegisterUserUseCase.js
│   │       ├── LoginUserUseCase.js
│   │       └── GetProfileUseCase.js
│   │
│   ├── infrastructure/             # concrete implementations of the ports above
│   │   ├── database/mongoose/
│   │   │   ├── connection.js
│   │   │   ├── models/UserModel.js
│   │   │   └── repositories/MongooseUserRepository.js
│   │   └── security/
│   │       ├── PasswordHasher.js   # bcryptjs
│   │       └── TokenService.js     # jsonwebtoken
│   │
│   └── interfaces/http/            # the "delivery mechanism" — Express
│       ├── controllers/AuthController.js
│       ├── routes/{index.js,authRoutes.js}
│       ├── middlewares/{authMiddleware,errorHandler,notFoundHandler,validateRequest}.js
│       └── validators/authValidators.js
├── .env.example
└── package.json
```

**Why this matters in practice:** to swap MongoDB for PostgreSQL, you write a new class that implements `UserRepository` and change one line in `container.js` — `RegisterUserUseCase`, `LoginUserUseCase`, the controller, and the routes never change.

## Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment** — copy the example file and fill in real values:
   ```bash
   cp .env.example .env
   ```
   | Variable         | Description                                             |
   |------------------|----------------------------------------------------------|
   | `PORT`           | HTTP port (default `5000`)                               |
   | `NODE_ENV`       | `development` \| `production` \| `test`                  |
   | `MONGO_URI`      | MongoDB connection string                                 |
   | `JWT_SECRET`     | Long random secret used to sign JWTs — **change this**    |
   | `JWT_EXPIRES_IN` | Token lifetime, e.g. `7d`, `1h`                           |
   | `CORS_ORIGIN`    | `*` or a comma-separated list of allowed origins          |

3. **Start MongoDB** (locally, e.g. `brew services start mongodb-community`, or point `MONGO_URI` at MongoDB Atlas).

4. **Run the server**
   ```bash
   npm run dev     # nodemon, auto-restarts on changes
   # or
   npm start       # plain node
   ```
   You should see:
   ```
   [mongoose] connected to mongodb://127.0.0.1:27017/clean_auth_api
   [server] listening on http://localhost:5000 (development)
   ```

## API Reference

Base URL: `http://localhost:5000/api`

All responses are JSON of the shape `{ "success": boolean, "data"?: ..., "message"?: ..., "details"?: [...] }`.

### Health check
```
GET /api/health
```

### Register
```
POST /api/auth/register
Content-Type: application/json

{
  "name": "Ada Lovelace",
  "email": "ada@example.com",
  "password": "supersecret"
}
```
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Ada Lovelace","email":"ada@example.com","password":"supersecret"}'
```
`201 Created` → `{ "success": true, "data": { "id", "name", "email", "createdAt" } }`

### Login
```
POST /api/auth/login
Content-Type: application/json

{
  "email": "ada@example.com",
  "password": "supersecret"
}
```
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"ada@example.com","password":"supersecret"}'
```
`200 OK` → `{ "success": true, "data": { "token": "<jwt>", "user": { ... } } }`

### Get current user (protected)
```
GET /api/auth/me
Authorization: Bearer <jwt>
```
```bash
curl http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer <paste the token from /login here>"
```
`200 OK` → `{ "success": true, "data": { "id", "name", "email", "createdAt" } }`
`401 Unauthorized` if the header is missing/invalid or the token is expired.

## Error handling

Every thrown `AppError` subclass (`ValidationError` 422, `UnauthorizedError` 401, `ConflictError` 409, `NotFoundError` 404) is mapped to its HTTP status by the central `errorHandler` middleware. Anything else falls through as a `500` with the raw error logged server-side only.

## Extending this project

- Add a new feature the same way auth was built: `domain` entity/port → `application` use case → `infrastructure` implementation → `interfaces/http` controller + routes, then wire it in `container.js`.
- Add refresh tokens, password reset, or roles/permissions as new use cases without touching the existing ones.
- Swap `MongooseUserRepository` for a Postgres/Prisma/in-memory one for tests by implementing `UserRepository` and injecting it in `container.js` (e.g. a different container for `NODE_ENV=test`).
