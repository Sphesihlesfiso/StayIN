# Rate Limiting

## 1. Overview

StayIn uses Upstash Redis and `@upstash/ratelimit` to limit requests to selected authentication endpoints.

The configuration is in `backend/src/config/upstash.ts`; the reusable middleware is in `backend/src/middleware/rateLimiter.ts`.

## 2. Configured limiters

| Limiter | Maximum requests | Window | Prefix |
|---|---:|---|---|
| `loginLimiter` | 5 | 1 minute | `stayin:login` |
| `registerLimiter` | 5 | 1 hour | `stayin:register` |
| `passwordResetLimiter` | 3 | 15 minutes | `stayin:password-reset` |
| `verificationLimiter` | 5 | 15 minutes | `stayin:verification` |
| `generalAuthLimiter` | 100 | 1 minute | `stayin:auth` |

All use the sliding-window algorithm.

## 3. Applied routes

| Route | Limiter |
|---|---|
| `POST /auth/sign-up` | `registerLimiter` |
| `POST /auth/sign-in` | `loginLimiter` |
| `POST /auth/forgot-password` | `passwordResetLimiter` |
| `POST /auth/reset-password` | `passwordResetLimiter` |
| `POST /auth/verify-email` | `verificationLimiter` |
| `POST /auth/resend-verification` | `verificationLimiter` |

The forgot-password and reset-password routes share one limiter instance. The verification and resend-verification routes also share one limiter instance.

The reviewed `auth.routes.ts` did not apply a limiter to sign-out or session-check routes.

`generalAuthLimiter` is configured but was not applied to a route in the reviewed router. Defining a limiter does not enforce it; a route must invoke `createRateLimiter(...)` with that instance.

## 4. Middleware behaviour

The middleware identifies requests using `req.ip`, calls the configured limiter and allows the request to continue when the limit has not been exceeded.

It sets rate-limit response headers and returns HTTP 429 when the limit is exceeded. Limiter errors are passed to Express error handling.

## 5. Environment variables

```env
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=
```

Do not commit actual credentials.

## 6. Production considerations

- Configure Express trusted-proxy behaviour to match the production proxy topology.
- Verify that `req.ip` represents the intended client identity.
- Monitor Redis connectivity and limiter failures.
- Reassess limits as usage patterns change.
- Consider rate-limiting additional expensive or abuse-prone endpoints where appropriate.
