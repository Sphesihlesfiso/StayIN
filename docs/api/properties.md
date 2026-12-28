# Property API

## 1. Overview

Property routes are mounted under `/properties`. The API supports public listing discovery and authenticated property management.

Implementation:
- `backend/src/routes/property.routes.ts`
- `backend/src/controller/property.controller.ts`
- `backend/src/services/property.service.ts`
- `backend/src/services/cloudinary.service.ts`
- `shared/schema/property.schema.ts`

## 2. Endpoints

| Method | Endpoint | Authentication | Purpose |
|---|---|---|---|
| GET | `/properties` | Public | Search and list properties |
| GET | `/properties/:id` | Public | Retrieve one property |
| GET | `/properties/landlord` | Required | Retrieve current user's listings |
| POST | `/properties` | Required | Create a listing |
| PATCH | `/properties/:id` | Required | Update a listing |
| DELETE | `/properties/:id` | Required | Delete a listing |

## 3. List properties

`GET /properties`

Query parameters:

| Parameter | Type | Behaviour |
|---|---|---|
| `page` | number | Defaults to 1; minimum 1 |
| `limit` | number | Defaults to 6; constrained to 1–50 |
| `search` | string | Partial, case-insensitive search across title, description, town, suburb and address |
| `propertyTypes` | comma-separated string | Filters by supported property types |
| `minPrice` | number | Minimum monthly rent |
| `maxPrice` | number | Maximum monthly rent |
| `nsfasAccredited` | boolean string | Filters NSFAS accreditation |
| `parking` | boolean string | Filters parking |
| `genderPreferences` | string | Filters gender preference |
| `province` | string | Case-insensitive exact match |
| `town` | string | Case-insensitive exact match |

Supported property types in the reviewed controller:
`Single_room`, `Sharing_room`, `Student_accommodation`, `Guesthouse`, `Flat`, `Apartment`, `House`, `Cottage`.

Supported gender values in the reviewed controller:
`Male`, `Female`, `Mixed`, `Non_binary`.

Example:

```http
GET /properties?page=1&limit=6&town=Stellenbosch&minPrice=3000&maxPrice=8000&parking=true
```

The response includes `properties` and a `pagination` object containing `currentPage`, `totalPages`, `totalProperties`, `limit`, `hasNextPage` and `hasPreviousPage`.

Results are ordered newest first and include property images.

## 4. Retrieve one property

`GET /properties/:id`

The response includes the property, images, nearby places and a limited landlord projection containing `id`, `username` and `number`.

A missing property returns 404. The route validates the ID as a positive integer.

## 5. Retrieve current landlord's listings

`GET /properties/landlord`

Authentication is required. The backend obtains the user ID from `req.user`; the client does not choose the landlord ID. The response includes images and nearby places.

## 6. Create a property

`POST /properties`

Authentication is required. The request uses `multipart/form-data`:

| Field | Content |
|---|---|
| `data` | JSON string validated against `createPropertySchema` |
| `images` | Image files; maximum five at this route |

The backend uses Multer memory storage and uploads image buffers to Cloudinary. Image records store the secure URL, Cloudinary public ID and caption.

The service associates the new property with the authenticated user and creates supplied image and nearby-place records.

## 7. Update a property

`PATCH /properties/:id`

Authentication and ownership are required. The request uses `multipart/form-data`.

| Field | Content |
|---|---|
| `data` | JSON string validated against `updatePropertySchema` |
| `images` | New image files |
| `removedImages` | JSON array of existing Cloudinary public IDs to remove |
| `imageCaptions` | JSON array of captions for new files |
| `updatedImageCaptions` | JSON array of `{ publicId, caption }` for existing images |

The number of new captions must match the number of uploaded files. The service checks that removed and caption-updated image IDs belong to the property.

Property, image-record and nearby-place changes are performed in a Prisma transaction. Cloudinary cleanup occurs outside the database transaction. If the database update fails, the service attempts to remove newly uploaded Cloudinary assets.

When `nearbyPlaces` is provided, the service synchronizes existing records, creates new records and removes omitted records. Submitted IDs are checked against the property.

## 8. Delete a property

`DELETE /properties/:id`

Authentication and ownership are required. The database property is deleted first, then associated Cloudinary assets are deleted on a best-effort basis.

A successful deletion returns `204 No Content`.

## 9. Upload restrictions

The reviewed upload middleware uses:
- Memory storage.
- JPEG, PNG and WebP formats.
- A 5 MB per-file size limit.
- A maximum of five files at the property routes.

The Multer middleware's internal file-count setting is higher, but the route-level `upload.array("images", 5)` is the effective route limit.

## 10. Response and errors

Successful JSON responses use `{ success, message, data }`. Validation responses include `errors`.

Common statuses include 400 for invalid input, 401 for missing authentication, 403 for failed ownership checks, 404 for missing properties and 500 for unexpected errors.

## 11. Implementation note

The reviewed application entry point mounted the property router. The separate nearby-place router was present in the source but was not mounted at that time. Nearby-place operations described above are the nested operations handled by the property service; verify router mounting before relying on separate nearby-place endpoints.
