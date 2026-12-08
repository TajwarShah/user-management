# User Management

A user management application: a **React + TypeScript** frontend (Vite) that talks to a **CodeIgniter 4** JSON REST API backed by **MySQL**.

```
user-management/
├── backend/    CodeIgniter 4.7 REST API (PHP 8.2+, MySQL)
└── frontend/   React 19 + TypeScript app (Vite)
```

| | URL |
|---|---|
| **API base URL the frontend expects** | `http://localhost:8080` (set by `VITE_API_BASE_URL` in `frontend/.env`) |
| Frontend dev server | `http://localhost:5173` |
| **Live demo** | App: <https://user-management-one-topaz.vercel.app/> · API: <https://user-management-production-07fdbac3.up.railway.app/users> |

## Requirements

- PHP 8.2 or newer with the `intl`, `mbstring` and `mysqli` extensions (and `sqlite3` to run the tests)
- Composer 2
- MySQL 8+ (or MariaDB) running locally
- Node.js 20.19+ and npm

## 1. Backend (CodeIgniter 4)

```bash
cd backend
composer install

# Configuration lives in .env (never committed). Copy the example and
# set your MySQL username and password.
cp .env.example .env

php spark db:create user_management   # creates the database
php spark migrate                     # creates the `user` table
php spark db:seed UserSeeder          # inserts 12 sample users (safe to re-run)

php spark serve                       # API on http://localhost:8080
```

Prefer plain SQL to migrations? Create the database and import [`backend/database/user_management.sql`](backend/database/user_management.sql) (schema and seed data) instead of running `migrate` and `db:seed`.

### API

All requests and responses are JSON.

| Method | Path | Success | Errors |
|---|---|---|---|
| `GET` | `/users` | `200` array of users | |
| `GET` | `/users/{id}` | `200` user | `404` |
| `POST` | `/users` | `201` created user, with a `Location` header | `422`, `400` |
| `PUT` | `/users/{id}` | `200` updated user | `422`, `404`, `400` |
| `DELETE` | `/users/{id}` | `204` no body | `404` |

A user:

```json
{
  "id": 1,
  "first_name": "Ana",
  "last_name": "Morales",
  "email": "ana.morales@example.com",
  "gender": "female",
  "telephone": "+34 600 111 222",
  "age": 29
}
```

Validation rules (enforced on the server, mirrored in the form):

| Field | Rule |
|---|---|
| `first_name`, `last_name` | required, up to 100 characters |
| `email` | required, valid format, unique, up to 254 characters |
| `gender` | required; one of `male`, `female`, `other` |
| `telephone` | optional; 6 to 30 characters: digits, spaces and `+ ( ) . -` |
| `age` | required; whole number from 0 to 150 |

Error responses share one shape. `errors` is present only for `422`:

```json
{
  "message": "Validation failed.",
  "errors": { "email": "This email is already in use." }
}
```

`400` is returned when the body is not a JSON object. `PUT` replaces the whole user, so it requires the same fields as `POST`.

CORS is handled by CodeIgniter's `cors` filter. The allowed origins come from `CORS_ALLOWED_ORIGINS` in `backend/.env` (comma-separated); the default is the Vite dev server, `http://localhost:5173`.

### Backend tests

```bash
cd backend
composer test
```

[`tests/feature/UsersApiTest.php`](backend/tests/feature/UsersApiTest.php) is an integration suite: every test sends a request through routing, the CORS filter, the controller, validation and the database, and covers each endpoint's success and error statuses. The tests run on an in-memory SQLite database built from the real migrations, so they need no setup and never touch your MySQL data.

## 2. Frontend (React)

```bash
cd frontend
npm install
cp .env.example .env    # VITE_API_BASE_URL=http://localhost:8080
npm run dev             # http://localhost:5173
```

Other scripts: `npm run build` (type-check and production build), `npm test` (unit tests for the form validation), `npm run lint`.

If you serve the frontend from another origin, add that origin to `CORS_ALLOWED_ORIGINS` in `backend/.env`.

## Deployment

The frontend is a static site and deploys to **Vercel**. Vercel does not run PHP or host MySQL, so the API and its database run on **Railway**, built from [`backend/Dockerfile`](backend/Dockerfile).

### API and MySQL on Railway

1. Create a project, add a **MySQL** database, then add a service from this GitHub repository with **Root Directory** `backend`. Railway builds the Dockerfile.
2. Set these variables on the API service (underscores replace the dots used in `.env`):

   | Variable | Value |
   |---|---|
   | `database_default_hostname` | `${{MySQL.MYSQLHOST}}` |
   | `database_default_port` | `${{MySQL.MYSQLPORT}}` |
   | `database_default_database` | `${{MySQL.MYSQLDATABASE}}` |
   | `database_default_username` | `${{MySQL.MYSQLUSER}}` |
   | `database_default_password` | `${{MySQL.MYSQLPASSWORD}}` |
   | `database_default_DBDriver` | `MySQLi` |
   | `app_baseURL` | the public URL Railway gives the service, with a trailing slash |
   | `CORS_ALLOWED_ORIGINS` | the Vercel URL of the frontend, without a trailing slash |

3. Generate a public domain for the service. On every start the container applies the migrations and inserts the sample users.

### Frontend on Vercel

1. Import the repository and set **Root Directory** to `frontend`. Vercel detects Vite.
2. Add the environment variable `VITE_API_BASE_URL` with the Railway URL of the API (no trailing slash), then deploy.
3. Put the resulting Vercel URL in `CORS_ALLOWED_ORIGINS` on Railway.

## Where things are

### Backend

| Path | Purpose |
|---|---|
| `app/Config/Routes.php` | The five USER routes, plus the `OPTIONS` routes for CORS preflight |
| `app/Controllers/Users.php` | HTTP only: reads the request, runs validation, picks the status code |
| `app/Validation/UserRules.php` | Validation rules shared by create and update |
| `app/Models/UserModel.php` | Persistence (CodeIgniter Model and Query Builder) |
| `app/Database/Migrations/` | Creates the `user` table |
| `app/Database/Seeds/UserSeeder.php` | 12 sample users |
| `app/Config/Cors.php` | CORS settings, with origins read from `.env` |
| `database/user_management.sql` | SQL dump (schema and seed data) |

### Frontend

| Path | Purpose |
|---|---|
| `src/api/client.ts` | `fetch` wrapper: base URL, JSON, typed `ApiError` / `NetworkError` |
| `src/api/users.ts` | One function per endpoint |
| `src/hooks/useUsers.ts` | TanStack Query hooks: the cached list and the three mutations |
| `src/lib/validation.ts` | Client-side validation and form ↔ API conversion (unit-tested) |
| `src/components/` | `UserTable`, `UserForm`, `UserFormDialog`, `DeleteUserDialog`, and the reusable `Modal`, `FormField`, `Alert`, `Spinner` |
| `src/App.tsx` | The page: loading, error and empty states, and which dialog is open |

## Assumptions

The specification leaves these points open. This is how I read each one:

- **PHP version.** The specification says PHP 8.1+, but CodeIgniter 4.7 itself requires PHP 8.2, so the project needs 8.2 or newer.
- **Table and endpoint names.** The table is `user` (singular, as specified) and the endpoints are `/users` (plural, as specified).
- **Columns.** The table has exactly the seven specified fields. I added no timestamps or soft-delete column.
- **`gender`.** No allowed values are given. I accept `male`, `female` and `other`, stored as a string.
- **`age`.** Only "required" is specified. I accept whole numbers from 0 to 150.
- **`telephone`.** Optional and stored as text, so international formats and leading zeros survive. An empty value is saved as `NULL`.
- **Lengths.** Names are limited to 100 characters and email to 254.
- **`PUT` is a full replacement**, so it requires the same fields as `POST`. There is no `PATCH`.
- **`400` for a body that is not a JSON object.** The specification lists `422` for invalid data; I kept `422` for validation failures and used `400` for a request that cannot be read at all.
- **`DELETE` is a hard delete**, and a second delete of the same user returns `404`.
- **No authentication, search or pagination.** None is requested; `GET /users` returns every user.

## Decisions

- **The table is created as InnoDB explicitly**, because some local MySQL setups (WAMP) still default to MyISAM.
- **Email uniqueness is enforced twice on purpose.** The `is_unique` validation rule gives a friendly `422`; the unique index is the real guarantee. If two requests race past the rule, the index rejects the second and the controller still answers `422` rather than `500`.
- **Validation sits at the HTTP boundary** in a small rules class, not in the controller body or the model, so the same rules serve create and update and the model stays reusable outside HTTP.
- **`gender` is a validated string** (`male`, `female`, `other`) rather than a MySQL `ENUM`, so adding a value is a code change and not a schema change.
- **TanStack Query holds the server data.** It caches the list, cancels superseded requests, and refetches the list after every create, edit and delete, so the table always shows what the server has. It is the only runtime dependency added to the frontend.
- **Forms use plain React state** and one pure validation function. With six fields, a form library would add more than it saves.
- **Dialogs use the native `<dialog>` element**, which provides the focus trap, Escape handling and backdrop.
- **Tests use SQLite in memory** for speed and zero setup. The trade-off is that MySQL-specific behaviour is not covered by the suite; the endpoints were also verified by hand against MySQL.
