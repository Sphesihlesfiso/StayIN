# File Upload Security

## 1. Overview

Property image uploads use Multer and Cloudinary.

Relevant files:
- `backend/src/middleware/upload.ts`
- `backend/src/controller/property.controller.ts`
- `backend/src/services/cloudinary.service.ts`
- `backend/src/services/property.service.ts`

## 2. Upload handling

The reviewed Multer configuration uses memory storage. Property routes accept the `images` multipart field and set a route-level maximum of five files.

The reviewed middleware allows JPEG, PNG and WebP files and limits each file to 5 MB.

## 3. Cloudinary storage

Image buffers are uploaded to the `stay-in/properties` Cloudinary folder.

The backend stores the returned secure URL, Cloudinary public ID and optional caption in the database.

The public ID is important for later image deletion and caption management.

## 4. Update validation

When a property is updated, the backend validates that image public IDs submitted for removal or caption changes belong to the property.

New image captions must correspond to the number of newly uploaded files.

## 5. Cleanup behaviour

For property updates, new files are uploaded before the database transaction. If the database operation fails, the service attempts to delete newly uploaded Cloudinary assets.

Removed assets are deleted from Cloudinary after the database transaction succeeds.

For property deletion, the database record is deleted before associated Cloudinary assets are removed. Cloudinary cleanup is best-effort and failures are logged.

## 6. Production review checklist

- Confirm the accepted file formats and file-size limits.
- Ensure the frontend cannot bypass backend file validation.
- Handle Multer-specific errors with appropriate client responses.
- Avoid logging file buffers or sensitive upload data.
- Monitor failed Cloudinary uploads and deletions.
- Consider cleanup/reconciliation for orphaned Cloudinary assets.
- Keep Cloudinary credentials on the backend only.
