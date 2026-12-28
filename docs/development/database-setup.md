# Database Setup

## 1. Database technology

StayIn uses PostgreSQL with Prisma ORM.

The Prisma schema reviewed for the backend is located at:

```text
backend/src/prisma/schema.prisma
```

The connection is configured through `DATABASE_URL`.

## 2. Data models

The reviewed schema contains these models:

| Model | Purpose |
|---|---|
| `User` | User accounts and roles |
| `Property` | Accommodation listings |
| `Image` | Images associated with properties |
| `NearbyPlace` | Places associated with a property |
| `EmailVerification` | Email verification records |
| `PasswordReset` | Password reset records |
| `SavedProperty` | User-to-property saved listing relationship |

The schema also defines enums for user roles, property types, gender restrictions and nearby-place categories.

Confirm the exact fields and enum values in the current `schema.prisma`; this document intentionally avoids duplicating every column.

## 3. Relationships

- A landlord/user can own multiple properties.
- A property can have multiple images.
- A property can have multiple nearby places.
- Saved properties connect users and properties.
- The saved-property relationship has a composite uniqueness constraint on user and property.
- Related records use the referential actions defined in the Prisma schema.

## 4. Local setup

1. Start a local PostgreSQL instance or create a development database.
2. Set `DATABASE_URL` in the backend environment.
3. Install backend dependencies.
4. Generate the Prisma client.
5. Apply development migrations.

Typical commands, subject to the current project configuration:

```bash
cd backend
npx prisma generate
npx prisma migrate dev
```

## 5. Inspecting the database

Prisma Studio can be started with:

```bash
npx prisma studio
```

Run it from the directory where the Prisma CLI can locate the project's schema and configuration.

## 6. Migration workflow

- Create migrations during development with `prisma migrate dev`.
- Review generated migration SQL before committing.
- Commit migration files with the application changes they support.
- Apply committed migrations to production using the production migration workflow, commonly `prisma migrate deploy`.
- Back up production data before risky schema changes.

Do not use `prisma migrate dev` against the production database.

## 7. Production database

The production database provider has not been confirmed in the reviewed material. The planned backend hosting is Railway; select and configure a PostgreSQL provider and set the production `DATABASE_URL` in the backend service environment.

Never commit database credentials.
