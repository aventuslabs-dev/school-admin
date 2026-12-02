# School Admin

Administrators register teachers and create classes, each with one form teacher.

|              |                                                                                  |
| ------------ | -------------------------------------------------------------------------------- |
| **Web app**  | https://school-admin-brown.vercel.app                                            |
| **API**      | https://school-admin-brown.vercel.app/api (e.g. `GET /api/teachers`)             |
| **Stack**    | TypeScript, Next.js 16 (React 19 UI + Node.js API routes), PostgreSQL, Zod, Tailwind, Vitest |
| **Postman**  | [`postman_collection.json`](postman_collection.json)                             |

The hosted database starts empty, so the spec's example requests work as written.

## Run locally

You need Node.js 20.9+ and PostgreSQL 14+.

```bash
docker compose up -d       # 1. start Postgres (or use any Postgres / a free Neon database)
cp .env.example .env       # 2. set DATABASE_URL (the default matches docker-compose.yml)
npm install
npm run db:migrate         # 3. create the tables
npm run db:seed            #    optional: adds Mary, Ken, Class 1A and Class 2B from the spec
npm run dev                # 4. open http://localhost:3000
```

| Command             | What it does                                                    |
| ------------------- | --------------------------------------------------------------- |
| `npm test`          | API tests with in-memory repositories (no database needed)      |
| `npm run typecheck` | TypeScript check                                                |
| `npm run lint`      | ESLint                                                          |
| `npm run build`     | Production build (`npm start` serves it)                        |

`TEST_DATABASE_URL=<postgres url> npm test` also runs the SQL integration tests (constraints, concurrency, migrations). **They empty the tables**, so use a throwaway database.

## API

| Method | Path            | Body                                       | Success                                                     |
| ------ | --------------- | ------------------------------------------ | ----------------------------------------------------------- |
| POST   | `/api/teachers` | `{ name, subject, email, contactNumber }`  | `201` + the created teacher                                 |
| GET    | `/api/teachers` |                                            | `200` `{ "data": [{ name, subject, email, contactNumber }] }` |
| POST   | `/api/classes`  | `{ level, name, teacherEmail }`            | `201` + the created class                                   |
| GET    | `/api/classes`  |                                            | `200` `{ "data": [{ level, name, formTeacher: { name } }] }` |

Errors always look like `{ "error": "message" }`:

| Status | When                                                                                     |
| ------ | ---------------------------------------------------------------------------------------- |
| 400    | Invalid field, malformed JSON, or a `teacherEmail` that no teacher has                   |
| 404    | Unknown `/api/*` route                                                                   |
| 405    | Method other than GET/POST                                                               |
| 409    | Email already registered, class name taken, or teacher is already a form teacher         |
| 413    | Body larger than 10 KB                                                                   |
| 415    | POST without `Content-Type: application/json`                                            |
| 500    | Unexpected error (generic message; details are only logged on the server)               |

## Code structure

```
migrations/            SQL schema, applied in filename order by `npm run db:migrate`
scripts/               migrate and seed CLIs
src/
  app/                 Next.js routes: one small file per page and per API endpoint
  components/
    teachers.tsx       Teachers list + Add Teacher form
    classes.tsx        Classes list + Add Class form
    list-page.tsx      Shared table page (loading / error / empty states)
    ui.tsx             Buttons, inputs, form layout
  lib/                 Shared by browser and server
    schemas.ts         Validation rules (Zod) and API types; used by forms AND the API
    api-client.ts      Typed fetch wrapper for the browser
    hooks.ts           useAsync (loading data), useForm (validation + submit)
  server/
    http.ts            Body parsing, validation, error-to-JSON, GET/POST route factory
    teachers.ts        Teacher repository (SQL) + service (business rules)
    classes.ts         Class repository (SQL) + service (business rules)
    db.ts              Connection pool, unique-constraint errors
    container.ts       Wires pool -> repositories -> services
tests/                 Vitest API tests + optional Postgres integration tests
```

**How a request flows:** `app/api/*/route.ts` → `http.ts` (parse + validate) → service (rules) → repository (SQL). Repositories sit behind interfaces, so tests swap in in-memory versions.

**Security:**

- Every query is parameterized.
- Input is validated strictly, with length limits; fields outside the schema are dropped.
- Bodies are capped at 10 KB, and POSTs must be JSON.
- Internal errors never reach the client.
- Security headers are set in `next.config.ts`.
- Uniqueness rules are database constraints, so two simultaneous requests can't both succeed (an integration test fires two at once to check this).

## Assumptions

- **No login or access control**, per the brief.
- **Subject is free text** (up to 100 characters). The UI offers a dropdown of common subjects, but the API accepts any value.
- **Class level** must be one of `Primary 1` to `Primary 6`, matching the design's dropdown.
- **Contact number** is up to 20 characters of digits, spaces, `+ - ( )`, with at least one digit. There's no country-specific format.
- **Emails are unique and case-insensitive.** They're trimmed and lower-cased before they're stored.
- **Class names are unique**, case-insensitively.
- **A teacher can be the form teacher of only one class**, per the brief. A teacher doesn't need a class.
- **An unknown `teacherEmail` returns 400, not 404.** The endpoint exists; it's the body that refers to something missing.
- **POST returns the created resource** in the same shape as the list items.
- **Lists are in creation order**, without pagination.
- **Unknown fields are ignored**, and text fields are trimmed.

## Suggestions on the API design

- **Add IDs.** Resources have no `id`, so they can't be updated or deleted later. Classes also refer to teachers by email, which breaks if an email changes.
- **Return the form teacher's email in classes.** The teacher's name alone can't tell two teachers with the same name apart.
- **Filtering and pagination.** For example, "teachers without a class" would suit the Add Class dropdown.
- **Field-level errors.** Add an optional `details: [{ field, message }]` next to `error`, so clients can highlight individual inputs.
- **Versioning.** Use a prefix such as `/api/v1`.
- **Reference-data endpoints.** `GET /api/levels` and `GET /api/subjects` would keep the UI dropdowns in sync with the server.

## Deploy (Vercel)

1. Import the GitHub repo into Vercel.
2. Add a Neon Postgres database under **Storage**. This sets `DATABASE_URL`.
3. Deploy. The `vercel-build` script runs migrations, then `next build`.
