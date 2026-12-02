# School Admin

A full-stack app that lets administrators register teachers and set up classes with a form teacher.

- **Stack:** Next.js 16 (App Router), React 19, TypeScript throughout, PostgreSQL (`pg`), Zod, Tailwind CSS, Vitest
- **Hosted app:** https://school-admin-brown.vercel.app
- **API base URL:** https://school-admin-brown.vercel.app/api (for example `GET /api/teachers`)

The hosted database starts empty, so the spec's example requests (such as registering Mary) work as written.

One codebase holds both halves. The React UI lives in `src/app` and `src/components`. The REST API is served by Next.js route handlers running on the Node.js runtime (`src/app/api`), and its business logic sits in `src/server`.

## Running locally

**Prerequisites:** Node.js 20.9+ and a PostgreSQL 14+ database.

```bash
# 1. Start Postgres (or use any existing instance / a free Neon database)
docker compose up -d

# 2. Configure the connection string
cp .env.example .env          # defaults match docker-compose.yml

# 3. Install, create the schema, and (optionally) load sample data
npm install
npm run db:migrate
npm run db:seed               # optional: Mary/Ken and Class 1A/2B from the spec

# 4. Start the app on http://localhost:3000
npm run dev
```

Production build: `npm run build && npm start`.

### Tests and checks

```bash
npm test             # API + service tests (in-memory repositories, no DB needed)
npm run typecheck
npm run lint
```

To also run the SQL-level integration tests (constraints, concurrency, migrations), point `TEST_DATABASE_URL` at a **throwaway** database. These tests truncate its tables.

```bash
TEST_DATABASE_URL=postgres://school:school@localhost:5432/school_admin_test npm test
```

A Postman collection is in [`postman_collection.json`](postman_collection.json).

## API

All errors return an appropriate status code and a body of the form `{ "error": "message" }`.

| Method | Path            | Success | Notes |
| ------ | --------------- | ------- | ----- |
| POST   | `/api/teachers` | 201     | Body `{ name, subject, email, contactNumber }`. Returns the created teacher. |
| GET    | `/api/teachers` | 200     | `{ "data": [{ name, subject, email, contactNumber }] }` |
| POST   | `/api/classes`  | 201     | Body `{ level, name, teacherEmail }`. Returns the created class. |
| GET    | `/api/classes`  | 200     | `{ "data": [{ level, name, formTeacher: { name } }] }` |

| Status | When |
| ------ | ---- |
| 400 | Validation failure, malformed JSON, non-object body, or `teacherEmail` that doesn't match a registered teacher |
| 404 | Unknown `/api/*` route |
| 405 | Unsupported method on a known route |
| 409 | Duplicate teacher email, duplicate class name, or a teacher who is already a form teacher |
| 413 | Body over 10 KB |
| 415 | `Content-Type` is not `application/json` on a POST |
| 500 | Unexpected error (generic message; details are only logged on the server) |

## Project structure

```
migrations/                 SQL migrations, applied in filename order
scripts/                    db:migrate and db:seed CLIs
src/
  app/                      Next.js routes: pages + /api route handlers (thin)
  components/               React UI (tables, forms, layout)
  lib/                      Shared by browser and server: constants, Zod schemas, API types, API client
  server/
    http.ts                 Body parsing/validation and error-to-JSON mapping
    container.ts            Wires the pg pool, repositories and services together
    teachers/, classes/     handlers -> service (business rules) -> repository (SQL)
tests/                      Vitest: API tests over in-memory repos + optional Postgres integration tests
```

Design notes:

- **Layering.** Route handlers only parse input and shape the response. Services own the business rules. Repositories own the SQL, behind interfaces, so tests can swap in in-memory versions.
- **One set of validation rules.** The Zod schemas in `src/lib/schemas.ts` validate both the forms in the browser and the API on the server.
- **The database enforces the invariants.** Unique email, one class per form teacher and unique class names are all database constraints. The service turns a constraint violation into a 409 with a readable message. This avoids check-then-insert races; an integration test fires two concurrent requests to prove it.
- **Security.** Every query is parameterized. Input is strictly validated with length limits and an allow-listed class level, and fields outside the schema are dropped. Bodies are capped at 10 KB, and POSTs require a JSON content type. Internal errors are never exposed to clients. Security headers (HSTS, `nosniff`, frame denial and so on) are set in `next.config.ts`, and React escapes all rendered output.

## Assumptions

- **No auth.** Login and access control are out of scope, per the brief.
- **Subject is free text** (1–100 characters). The UI offers a dropdown of common subjects (see `src/lib/constants.ts`), but the API doesn't restrict the value, so subjects outside that list are accepted.
- **Class levels come from a fixed list**, matching the dropdown in the design: Primary 1 to Primary 6. Any other value gets a 400.
- **Contact numbers** must be strings of up to 20 characters, made of digits, spaces, `+`, `-` and brackets, with at least one digit. No country-specific format is enforced, so `68129414`, `+65 6812 9414` and `12345678` are all accepted.
- **Teacher emails are unique** and treated case-insensitively: they're trimmed and lower-cased before storage and lookup.
- **Class names are unique** across the school, case-insensitively ("Class 1A" and "class 1a" clash).
- **A teacher can be the form teacher of at most one class**, per the brief. Registering a teacher doesn't require a class.
- **An unknown `teacherEmail` gets 400 rather than 404.** The URL `/api/classes` exists; it's the request body that refers to something missing.
- **POST responses return the created resource** in the same shape as the list items. The spec only fixes the status code.
- **Lists are returned in creation order.** The spec doesn't mention pagination, so there is none.
- **Unknown fields in request bodies are ignored**, not rejected.
- Leading and trailing whitespace in text fields is trimmed.

## Suggestions on the API design

- **Stable identifiers.** Responses carry no ID, so a class can't be addressed for later updates or deletes, and teachers can only be identified by email. Expose an `id` (or a slug) on each resource.
- **Classes reference teachers by email.** Using a teacher ID would survive email changes. The class response could also include the form teacher's email, so clients can tell apart two teachers with the same name.
- **Filtering and pagination.** `GET /api/teachers` will need filters (for example, "teachers without a class", which the Add Class dropdown wants) and pagination as the data grows.
- **Structured validation errors.** `{ "error": string }` is easy to consume, but an optional `details: [{ field, message }]` would let clients highlight individual fields.
- **Versioning.** A prefix such as `/api/v1` would allow breaking changes later.
- **Reference data endpoints.** Something like `GET /api/subjects` and `GET /api/levels` would let the UI's dropdowns stay in sync with the server's allowed values.

## Deployment (Vercel + Postgres)

1. Push this repository to GitHub and import it into Vercel. The framework is detected as Next.js.
2. Add a Postgres database: Vercel dashboard, then **Storage**, then **Neon** (or set `DATABASE_URL` yourself).
3. Deploy. Vercel runs the `vercel-build` script, which applies pending migrations (`npm run db:migrate`) before running `next build`. Migrations use the direct connection (`DATABASE_URL_UNPOOLED`) when it's available; the app itself uses the pooled `DATABASE_URL`.
