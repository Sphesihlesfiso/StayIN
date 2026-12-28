# StayIn System Overview

## 1. Purpose

StayIn is a web application for discovering accommodation and managing property listings. The system separates the browser-based frontend, API backend, shared validation schemas and external infrastructure.

## 2. High-level architecture

```text
Browser
  |
  | HTTPS / API requests
  v
React + TypeScript + Vite frontend
  |
  | HTTP requests, credentials included
  v
Express + TypeScript API
  |             |               |
  v             v               v
PostgreSQL    Cloudinary      Mailtrap
  |
  v
Prisma ORM

Authentication rate limiting:
Express middleware -> Upstash Redis
```

The frontend communicates with the backend through HTTP. The backend performs validation, authentication and business operations, then accesses PostgreSQL through Prisma.

Cloudinary stores uploaded property images. Mailtrap handles application email delivery. Upstash Redis supports rate limiting on selected authentication routes.

## 3. Repository boundaries

- `frontend/`: React application, user interface, client-side routing and API calls.
- `backend/`: Express API, middleware, controllers, services, configuration and Prisma schema.
- `shared/`: reusable schemas and types shared across application boundaries.
- `docs/`: project and implementation documentation.

## 4. Request lifecycle

1. A user interacts with the frontend.
2. The frontend sends an HTTP request to the backend.
3. Express matches the request to a mounted router.
4. Middleware performs applicable authentication, upload or rate-limit checks.
5. The controller parses and validates request data.
6. The service performs business logic and database or external-service operations.
7. The controller returns a JSON response or an appropriate status code.
8. The frontend handles the result.

## 5. External services

| Service | Responsibility |
|---|---|
| PostgreSQL | Persistent application data |
| Cloudinary | Property image storage |
| Mailtrap | Email delivery |
| Upstash Redis | Rate-limit storage |

## 6. Authentication boundary

The backend issues a JWT in an HTTP-only cookie. Protected routes use `protectRoute` to validate the cookie and load the corresponding user. The authenticated identity is exposed to downstream handlers as `req.user`.

The frontend must send requests with credentials enabled when the cookie is required.

## 7. Important implementation notes

- The API entry point reviewed mounted property, authentication, user and saved-property routers.
- A nearby-place router existed in the reviewed source but was not mounted in the main entry point at that time. Verify this before relying on its standalone endpoints.
- Authentication route limiters are applied individually. A separately configured general authentication limiter was not applied in the reviewed authentication router.
- The backend listens on `process.env.PORT || 3000`; local configuration may override this value.
- The frontend API base URL must match the backend's actual local or production URL.

## 8. Deployment topology

The planned deployment topology is:

- Frontend: Vercel.
- Backend: Railway.
- PostgreSQL: hosted PostgreSQL service.
- API hostname: `api.stay-in.co.za`.
- Main frontend hostname: `stay-in.co.za`.

The exact database provider, DNS records, email host and production environment values must be confirmed during deployment.
