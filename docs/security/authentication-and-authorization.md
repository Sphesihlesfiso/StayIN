# Authentication and Authorization

## 1. Overview

StayIn uses JWT-based authentication with an HTTP-only cookie. Protected endpoints use `protectRoute` to validate the session and load the authenticated user.

Authentication establishes identity. Authorization determines whether that user is allowed to perform a particular operation. These checks are not interchangeable.

## 2. JWT cookie

The cookie name is `jwt`. The token utility configures the cookie as HTTP-only and changes `secure` and `sameSite` behaviour between development and production.

The browser cannot read an HTTP-only cookie through JavaScript. The frontend must send credentialed requests when the backend needs the cookie.

## 3. Protected-route flow

1. The middleware reads the `jwt` cookie.
2. It verifies that `JWT_SECRET` is configured.
3. It verifies the JWT signature and claims.
4. It validates the decoded user ID.
5. It loads the user from PostgreSQL.
6. It assigns the authenticated user to `req.user`.
7. It calls `next()` when authentication succeeds.

The reviewed `req.user` projection includes ID, email, username and role.

## 4. Registration and verification

Registration validates input, normalizes email, checks for an existing account and hashes the password before storing it.

New accounts are created with email verification pending. A one-time verification code is generated, hashed for storage and associated with an expiry and attempt policy.

The reviewed implementation uses a five-digit code. Verify current service constants before changing expiry or attempt behaviour.

## 5. Login and logout

Login checks the account and password, and blocks accounts that have not completed email verification. Successful login issues the JWT cookie.

Logout is protected and clears the authentication cookie.

## 6. Authorization and ownership

The reviewed implementation does not use a universal role-check middleware across every route. Authorization is enforced in relevant controllers and services.

Examples include:
- Property update and deletion verify that the authenticated user owns the property.
- Nearby-place service operations verify property ownership.
- Saved-property controller operations include tenant-role checks.

Do not assume that `protectRoute` alone enforces landlord/tenant permissions. It authenticates the user; route-specific authorization must still be checked.

## 7. Password recovery and changes

The user service implements password change and password recovery operations. The reviewed recovery flow uses a short-lived one-time code, stores a hash, limits attempts and updates the password after successful verification.

The forgot-password response is designed not to disclose whether an email address is registered.

## 8. Rate limiting

Dedicated Upstash rate limiters are applied to registration, login, password recovery and email verification. See [Rate Limiting](rate-limiting.md).

## 9. Security considerations

- Keep `JWT_SECRET` private and sufficiently strong.
- Use HTTPS in production.
- Verify cookie domain, `secure` and `sameSite` settings against the final deployment domains.
- Configure CORS for the exact frontend origin and credentials.
- Keep authentication and authorization checks on the backend.
- Avoid logging passwords, tokens, verification codes or sensitive request bodies.
- Review session invalidation behaviour when passwords change or accounts are deleted.
- Verify trusted-proxy configuration before relying on IP-based rate limiting.
