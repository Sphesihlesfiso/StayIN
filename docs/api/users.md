# User API

## 1. Overview

User routes are mounted under `/users`. The reviewed routes operate on the currently authenticated user rather than accepting a user ID from the client.

Implementation:
- `backend/src/routes/user.routes.ts`
- `backend/src/controller/user.contoller.ts`
- `backend/src/services/user.service.ts`

## 2. Endpoints

| Method | Endpoint | Authentication | Purpose |
|---|---|---|---|
| GET | `/users/me` | Required | Retrieve current user's profile |
| PATCH | `/users/me` | Required | Update current user's profile |
| PATCH | `/users/me/password` | Required | Change password |
| DELETE | `/users/me` | Required | Delete current user's account |

## 3. Authentication and identity

All routes use `protectRoute`. The user identity is read from `req.user`, which is populated by the authentication middleware after validating the JWT cookie.

The client should not submit an arbitrary user ID to select which account is read or modified.

## 4. Profile retrieval and update

`GET /users/me` retrieves the authenticated user's profile.

`PATCH /users/me` updates profile fields after controller validation. The reviewed service handles email changes by initiating a new email-verification process.

Consult the current user controller and shared schemas for the exact accepted fields.

## 5. Password change

`PATCH /users/me/password` changes the authenticated user's password. Password operations should verify the current password and validate the new password according to the current schema and service implementation.

## 6. Account deletion

`DELETE /users/me` deletes the authenticated user's account. Review the Prisma relations and referential actions before changing deletion behaviour.

## 7. Errors

Expected errors include 400 for invalid input, 401 for missing authentication and application/database errors handled by the global error middleware.

## 8. Implementation references

- `backend/src/routes/user.routes.ts`
- `backend/src/controller/user.contoller.ts`
- `backend/src/services/user.service.ts`
- `backend/src/middleware/protectRoute.ts`
- `backend/src/prisma/schema.prisma`
