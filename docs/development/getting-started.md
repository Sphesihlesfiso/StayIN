# Getting Started

## 1. Prerequisites

Install the project-supported versions of:

- Node.js.
- npm.
- PostgreSQL, or access to a PostgreSQL database.
- Git.

Check the frontend and backend package files for the Node.js version and package manager expected by the current project.

## 2. Clone the repository

```bash
git clone <repository-url>
cd StayIN
```

## 3. Install dependencies

Install dependencies in each application directory and in the shared-schema location if it has its own package configuration.

```bash
cd backend
npm install

cd ../frontend
npm install
```

The repository root currently contains shared Zod schemas. Follow the root package configuration if shared dependencies or scripts are added.

## 4. Configure environment variables

Create local environment files based on the variables documented in [Environment Variables](environment-variables.md).

Do not commit `.env` files or share credentials.

## 5. Configure PostgreSQL and Prisma

Set `DATABASE_URL` to the development database connection string.

From the backend directory, inspect the Prisma scripts and schema, then run the project's migration or generation commands as appropriate.

Typical Prisma commands are:

```bash
npx prisma generate
npx prisma migrate dev
```

Use the actual scripts and Prisma configuration in the repository. Do not run migrations against production from a development workflow.

## 6. Start the backend

```bash
cd backend
npm run dev
```

The backend uses `process.env.PORT || 3000`. If your local `.env` sets `PORT`, the configured value takes precedence.

## 7. Start the frontend

In another terminal:

```bash
cd frontend
npm run dev
```

Vite's default development port is commonly 5173, but use the URL printed by the running dev server.

## 8. Verify the connection

Confirm that:

- The frontend API base URL points to the backend.
- The backend CORS origin matches the frontend origin.
- Credentialed requests are enabled where cookie authentication is required.
- PostgreSQL is reachable.
- External service credentials are configured if testing email, image uploads or rate limiting.

## 9. Troubleshooting

### Authentication check returns 401

A 401 response can be expected when no valid session cookie is present. Sign in and confirm the browser sends the cookie on credentialed API requests.

### CORS or cookie errors

Check the frontend origin, backend `CLIENT_URL`, Axios credential configuration, cookie attributes and whether the local frontend/API are using compatible schemes and hostnames.

### Database connection errors

Check that PostgreSQL is running and that `DATABASE_URL` points to the correct database.

### Image upload failures

Check Cloudinary configuration, accepted image formats, file-size restrictions and the route's image-count limit.

### Rate-limiter errors

Check both Upstash Redis environment variables and confirm that the Redis service is reachable.
