# Saved Properties API

## 1. Overview

Saved-property routes are mounted under `/saved-properties`. The reviewed router applies `protectRoute` to all routes, so every operation requires authentication.

Implementation:
- `backend/src/routes/saved-property.routes.ts`
- `backend/src/controller/saved-property.controller.ts`
- `backend/src/services/saved-property.service.ts`

## 2. Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/saved-properties/:propertyId` | Save a property |
| DELETE | `/saved-properties/:propertyId` | Remove a saved property |
| GET | `/saved-properties` | Retrieve saved properties |

## 3. Authentication

The authenticated user's ID is obtained from `req.user`. The API does not rely on a user ID supplied by the client.

The reviewed controller includes a tenant-role restriction for saved-property operations. Verify current controller logic if role rules change.

## 4. Save a property

`POST /saved-properties/:propertyId`

Creates a saved-property relationship between the authenticated user and the specified property.

The database uses a composite unique constraint on the user and property IDs to prevent duplicate saved records.

## 5. Remove a saved property

`DELETE /saved-properties/:propertyId`

Removes the saved-property relationship for the authenticated user and specified property.

## 6. Retrieve saved properties

`GET /saved-properties`

Returns saved properties belonging to the authenticated user. The reviewed service includes associated property information, images and nearby places.

## 7. Database model

The `SavedProperty` model connects `User` and `Property`. Its composite uniqueness constraint ensures that a user cannot create duplicate saved relationships for the same property.

## 8. Error handling

The API uses the shared success and error response helpers and the global error handler for unexpected failures.
