# Authentication API

## 1. Overview

Authentication endpoints are mounted under `/auth`. The backend uses a JWT stored in an HTTP-only cookie named `jwt`.

The authentication router applies dedicated Upstash rate limiters to registration, login, password recovery and email verification routes.

## 2. Endpoints

| Method | Endpoint | Authentication | Purpose |
|---|---|---|---|
| POST | `/auth/sign-up` | Public | Register an account |
| POST | `/auth/sign-in` | Public | Sign in |
| POST | `/auth/sign-out` | Required | Sign out |
| POST | `/auth/forgot-password` | Public | Start password recovery |
| POST | `/auth/reset-password` | Public | Complete password recovery |
| POST | `/auth/verify-email` | Public | Verify email address |
| POST | `/auth/resend-verification` | Public | Request another verification code |
| GET | `/auth/check` | Required | Check current session |

## 3. Registration

`POST /auth/sign-up`

The controller validates registration data using the shared authentication schema. The reviewed service normalizes email addresses, checks for existing accounts, hashes passwords and creates an email-verification record.

Allowed account roles in the reviewed schema are `LANDLORD` and `TENANT`; the default is `TENANT`.

Consult `shared/schema/auth.schema.ts` for the exact current request fields and validation constraints.

## 4. Login

`POST /auth/sign-in`

The service normalizes the email, verifies the password hash and prevents unverified accounts from signing in. On successful authentication, the backend issues the JWT cookie.

## 5. Email verification

- `POST /auth/verify-email`
- `POST /auth/resend-verification`

The reviewed implementation uses a five-digit verification code, stores a hash and applies an expiry and attempt limit. The exact current expiry and attempt policy should be checked in the authentication service before changing client behaviour.

## 6. Password recovery

- `POST /auth/forgot-password`
- `POST /auth/reset-password`

The reviewed user service uses a short-lived one-time code, stores a hash, limits attempts and updates the password after successful verification. The forgot-password flow is designed to avoid revealing whether an email address belongs to an account.

## 7. Sign out and session check

`POST /auth/sign-out` requires authentication and clears the session cookie.

`GET /auth/check` requires authentication and returns the authenticated user/session information.

## 8. Cookie and frontend requirements

The cookie is named `jwt` and is HTTP-only. Production cookie settings differ from development settings. The frontend API client must send credentials for requests that rely on the cookie.

The backend CORS configuration must allow the exact frontend origin and credentials.

## 9. Rate limits

See [Rate Limiting](../security/rate-limiting.md) for endpoint-specific limits.

## 10. Response formats

Successful and error responses follow the shared API response conventions. Validation errors include an `errors` property.

For exact request and response field definitions, consult the current shared Zod schemas and controller implementations.
