# Environment Variables

This document lists configuration variables identified in the reviewed backend. It does not contain actual credentials.

## Backend variables

| Variable | Purpose | Required when |
|---|---|---|
| `PORT` | Port used by the Express server | Optional; defaults to 3000 |
| `CLIENT_URL` | Allowed frontend origin for CORS | Local/production frontend integration |
| `DATABASE_URL` | PostgreSQL connection string | Database access |
| `JWT_SECRET` | Secret used to sign and verify JWTs | Authentication |
| `NODE_ENV` | Runtime environment, including production behaviour | Deployment |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary account identifier | Image operations |
| `CLOUDINARY_API_KEY` | Cloudinary API key | Image operations |
| `CLOUDINARY_SECRET_KEY` | Cloudinary API secret | Image operations |
| `MAIL_TRAP_TOKEN` | Mailtrap sending API token | Email delivery |
| `MAIL_TRAP_FROM_EMAIL` | Sender email address | Email delivery |
| `UPSTASH_REDIS_REST_URL` | Upstash Redis REST endpoint | Rate limiting |
| `UPSTASH_REDIS_REST_TOKEN` | Upstash Redis REST token | Rate limiting |

## Example template

Use placeholders only. Replace them locally with values from the relevant service dashboards.

```env
PORT=5000
CLIENT_URL=http://localhost:5173
DATABASE_URL=
JWT_SECRET=
NODE_ENV=development

CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_SECRET_KEY=

MAIL_TRAP_TOKEN=
MAIL_TRAP_FROM_EMAIL=

UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=
```

The `PORT` example is a local example only. The application default in the reviewed entry point is 3000 when `PORT` is not set.

## Frontend variables

Inspect the current Vite configuration and frontend API client to confirm the exact frontend variable names. Vite-exposed variables are bundled into browser code and must never contain private secrets.

## Security rules

- Never commit `.env` files.
- Never place backend credentials in frontend environment variables.
- Use separate development and production credentials.
- Rotate credentials if they are exposed.
- Configure production values in the hosting provider's environment-variable settings.
- Do not paste actual secrets into issue trackers, documentation or chat messages.
