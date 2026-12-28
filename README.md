# StayIn

StayIn is an accommodation-listing platform intended to help people discover and manage rental accommodation. The application supports public property discovery and authenticated landlord and tenant workflows.

## Technology

| Area | Technology |
|---|---|
| Frontend | React, TypeScript, Vite |
| UI | Tailwind CSS, shadcn/ui, Lucide |
| Client state | Zustand |
| Backend | Node.js, Express, TypeScript |
| Validation | Zod |
| ORM | Prisma |
| Database | PostgreSQL |
| Authentication | JWT stored in an HTTP-only cookie |
| Image storage | Cloudinary |
| Email | Mailtrap |
| Rate limiting | Upstash Redis and `@upstash/ratelimit` |

## Repository structure

```text
StayIN/
├── frontend/
├── backend/
├── shared/
├── docs/
└── README.md
```

The `shared` directory contains schemas shared between the frontend and backend.

## Main capabilities

- Public property browsing and property-detail retrieval.
- Property search, filtering and pagination.
- Authenticated property creation, editing and deletion.
- Property image uploads using Cloudinary.
- Nearby-place information associated with properties.
- User registration, email verification and login.
- Profile management and password operations.
- Saved properties.

## Local development

See [Getting Started](docs/development/getting-started.md) for setup instructions and [Environment Variables](docs/development/environment-variables.md) for configuration.

## Documentation

- [System overview](docs/architecture/system-overview.md)
- [Frontend architecture](docs/architecture/frontend-architecture.md)
- [Backend architecture](docs/architecture/backend-architecture.md)
- [API documentation](docs/api/)
- [Security documentation](docs/security/)
- [Database setup](docs/development/database-setup.md)
- [Production deployment](docs/deployment/production-deployment.md)

## Project status

This documentation describes the implementation reviewed during development. Verify route mounting, environment configuration, deployment settings and third-party service configuration against the current code before deploying. Items explicitly marked **To verify** require confirmation from the current project configuration.
