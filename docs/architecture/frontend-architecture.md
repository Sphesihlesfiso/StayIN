# StayIn Frontend Architecture

## 1. Overview

The frontend is a React application written in TypeScript and built with Vite. It provides the user interface for public property discovery and authenticated account and listing workflows.

## 2. Main technologies

| Technology | Responsibility |
|---|---|
| React | Component-based user interface |
| TypeScript | Static typing |
| Vite | Development server and production build |
| Tailwind CSS | Styling |
| shadcn/ui | Reusable interface components |
| Lucide | Interface icons |
| Zustand | Client-side state management |
| Axios | HTTP communication |
| Zod | Runtime schema validation |
| React Hook Form | Form state and validation integration |

Confirm package versions and currently installed libraries from `frontend/package.json`.

## 3. Application responsibilities

The frontend is responsible for:

- Rendering pages and reusable components.
- Handling navigation and route-level access.
- Collecting and validating user input.
- Managing client-side state.
- Sending requests to the backend.
- Displaying loading, success and error states.
- Uploading property images using multipart form data.

Business rules and authorization must still be enforced by the backend. Frontend checks alone are not a security boundary.

## 4. State management

Zustand is used for client-side state. The authentication store maintains the current authenticated user and authentication-related loading states.

The frontend should treat the backend as the source of truth for authentication. The authentication check endpoint can be used to restore the current session after a page reload.

## 5. API communication

Axios is used to communicate with the Express backend. The API client must use the correct backend base URL for the current environment.

For cookie-based authentication, requests that need the JWT cookie must include credentials. The backend CORS configuration must allow the frontend origin and credentials.

Do not hard-code production secrets or private service credentials in frontend code. Anything bundled into a browser application must be treated as public.

## 6. Forms and validation

Forms use React Hook Form and Zod where configured. Shared schemas in the repository's `shared/` directory can keep frontend and backend input rules aligned.

The backend must always validate incoming data independently.

## 7. Property image workflows

Property creation and editing use multipart form data. The property JSON is sent in the `data` field, while image files are sent under the `images` field. The update flow also sends image-removal and caption metadata.

See [Property API](../api/properties.md) for the backend request contract.

## 8. To verify

The backend review does not establish every current frontend route, component path or page-level data flow. Before treating this document as a complete component map, update it from the current `frontend/src` tree and route configuration.
