# StayIn Backend Architecture

## 1. Overview

The backend is a REST API built with Express and TypeScript. It uses Prisma to access PostgreSQL and integrates with Cloudinary, Mailtrap and Upstash Redis.

## 2. Directory structure

```text
backend/src/
├── config/
├── controller/
├── errors/
├── mailtrap/
├── middleware/
├── prisma/
├── routes/
├── services/
├── utils/
└── index.ts
```

Shared schemas are located in the repository-level `shared/schema/` directory.

## 3. Application entry point

`backend/src/index.ts` configures the Express application, loads environment configuration, installs middleware and mounts routers.

The reviewed entry point configures:

- CORS using `CLIENT_URL`, with a local frontend fallback.
- Cookie parsing.
- JSON request parsing.
- URL-encoded request parsing.
- Global error handling.
- The HTTP listener.

The reviewed routers are mounted under:

| Prefix | Router |
|---|---|
| `/properties` | Property routes |
| `/auth` | Authentication routes |
| `/users` | User routes |
| `/saved-properties` | Saved-property routes |

A nearby-place router existed in the reviewed source but was not mounted in the reviewed entry point. Verify current code before assuming its standalone routes are available.

The server listens on `process.env.PORT || 3000`. Local environment configuration may override the default.

## 4. Architectural layers

### Routes

Route files define HTTP methods, paths and middleware.

### Middleware

Middleware handles cross-cutting concerns such as authentication, rate limiting, input parameter checks and file uploads.

### Controllers

Controllers handle HTTP-specific work: reading parameters and request bodies, validating input, calling services and sending responses.

### Services

Services contain business logic and coordinate Prisma and external services.

### Configuration

The `config/` directory initializes shared infrastructure clients such as Prisma, Cloudinary, Mailtrap and Upstash Redis.

### Utilities and errors

Utilities provide response helpers, asynchronous error forwarding, JWT cookie handling and Prisma error mapping. `AppError` represents expected application errors.

## 5. Request lifecycle

1. Express receives the request.
2. The matching router applies route middleware.
3. Authentication middleware verifies the JWT cookie when required.
4. Upload or rate-limit middleware runs when configured.
5. The controller parses and validates request data.
6. The controller calls the relevant service.
7. The service performs business logic and database or external-service operations.
8. The controller sends the response.
9. Unhandled errors are passed to the global error handler.

## 6. Authentication

The JWT is stored in an HTTP-only cookie named `jwt`. `protectRoute` verifies the token, validates the user identifier and loads the user from the database. It populates `req.user` with the user's ID, email, username and role.

The cookie is configured with production-aware `secure` and `sameSite` settings in the token utility. Review these settings against the final frontend/API domain topology before deployment.

## 7. Database access

Prisma provides database access. The schema defines users, properties, images, nearby places, email verification records, password reset records and saved properties.

See [Database Setup](../development/database-setup.md).

## 8. External integrations

- Cloudinary: image upload and deletion.
- Mailtrap: verification and password-related emails.
- Upstash Redis: rate limiting for selected authentication endpoints.

## 9. API response conventions

Successful responses generally use:

```json
{
  "success": true,
  "message": "Success",
  "data": {}
}
```

Error responses generally use:

```json
{
  "success": false,
  "message": "An error occurred",
  "data": null
}
```

Validation responses include an `errors` field:

```json
{
  "success": false,
  "message": "Input validation failed.",
  "errors": [],
  "data": null
}
```

## 10. Error handling

The global error handler handles application errors and unexpected errors. Prisma errors are mapped by the shared Prisma error utility. The reviewed mappings include common unique-constraint, missing-record, foreign-key and validation failures.

## 11. Build and start

The reviewed backend scripts include:

```bash
npm run dev
npm run build
npm start
```

The build script clears the previous `dist` directory, runs TypeScript compilation and applies configured path aliases. The start script runs the compiled backend entry point.

Verify the current `package.json` and `tsconfig.json` if these scripts have changed.
