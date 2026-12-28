# Production Deployment

## 1. Planned architecture

The current deployment plan is:

| Component | Planned platform |
|---|---|
| Frontend | Vercel |
| Backend | Railway |
| Database | Hosted PostgreSQL; provider to confirm |
| Image storage | Cloudinary |
| Email delivery | Mailtrap or selected production email provider |
| Rate limiting | Upstash Redis |
| Main domain | `stay-in.co.za` |
| API domain | `api.stay-in.co.za` |

The domain is intended to serve the frontend, while the API uses a separate subdomain.

## 2. Pre-deployment checks

Before deploying:

- Ensure the frontend production build succeeds.
- Ensure the backend TypeScript build succeeds.
- Confirm all required environment variables.
- Confirm Prisma migrations are committed.
- Remove temporary debug logging.
- Confirm file upload and error-handling behaviour.
- Confirm the current application entry point mounts every router intended for production.
- Confirm frontend API base URL and backend CORS configuration.
- Test authentication cookies across the production frontend and API domains.

## 3. Backend deployment

Deploy the backend to Railway.

Configure the backend start/build commands to match the current backend package scripts. The reviewed scripts include a TypeScript build and a compiled Node.js start command.

Set the production environment variables in Railway. At minimum, review:

- `PORT` (use the port provided by the hosting platform).
- `CLIENT_URL`.
- `DATABASE_URL`.
- `JWT_SECRET`.
- `NODE_ENV=production`.
- Cloudinary credentials.
- Mailtrap credentials.
- Upstash Redis credentials.

Do not commit production credentials.

## 4. Database deployment

Provision a production PostgreSQL database and configure `DATABASE_URL`.

Apply committed Prisma migrations using the production migration workflow, typically:

```bash
npx prisma migrate deploy
```

Do not run development migrations against production.

Take a backup before significant schema changes and establish a recovery procedure.

## 5. Frontend deployment

Deploy the frontend to Vercel.

Configure the frontend's API base URL to point to the production API hostname. Confirm the exact Vite environment variable name from the current frontend API client.

Build and test the production frontend before assigning the custom domain.

## 6. Domain and DNS

Planned hostnames:

- `stay-in.co.za`: frontend.
- `www.stay-in.co.za`: redirect or alias to the primary frontend hostname.
- `api.stay-in.co.za`: backend API.

Add only the DNS records provided by Vercel and Railway for the actual project configuration. Do not guess record types or target values.

Wait for DNS propagation and verify HTTPS certificates before testing production authentication.

## 7. CORS and cookies

Configure backend CORS to allow the exact production frontend origin and credentials.

Review the JWT cookie settings:
- `httpOnly` should remain enabled.
- `secure` should be enabled in production.
- `sameSite` must be compatible with the deployed frontend/API relationship.
- Cookie domain and path must be intentional.

Test sign-in, session restoration, protected requests and sign-out in a real browser on the production domains.

## 8. External services

### Cloudinary

Configure production Cloudinary credentials and verify image upload, display, update and deletion.

### Email

Configure a verified sender/domain with the chosen email provider. Test verification and password-recovery emails. Do not assume a development/sandbox sender is suitable for production.

### Upstash

Configure the production Redis REST URL and token. Test the authentication rate limits and verify that client IP handling is correct behind the hosting proxy.

## 9. Post-deployment smoke tests

- Homepage loads over HTTPS.
- Property listing endpoint returns data.
- Search and pagination work.
- Property detail pages load.
- Registration and email verification work.
- Login sets the expected cookie.
- Session check works after page refresh.
- Protected endpoints reject unauthenticated requests.
- Landlords can manage only their own listings.
- Property images upload and display.
- Saved properties work for permitted users.
- Password recovery works.
- Rate limits return HTTP 429 when exceeded.
- CORS and cookies work across the production domains.

## 10. Operations

Establish a process for:
- Monitoring application logs and errors.
- Rotating credentials.
- Backing up PostgreSQL.
- Applying database migrations.
- Monitoring Cloudinary and email usage.
- Reviewing rate limits and abuse patterns.
- Rolling back failed deployments.

## 11. Values still to confirm

- Production PostgreSQL provider and connection configuration.
- Exact Vercel and Railway DNS records.
- Production email provider and verified sender.
- Exact frontend environment variable names.
- Final CORS and cookie domain settings.
- Whether the separate nearby-place router is mounted in the deployed application.
