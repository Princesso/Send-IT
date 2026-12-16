[![CI](https://github.com/Princesso/Send-IT/actions/workflows/ci.yml/badge.svg?branch=develop)](https://github.com/Princesso/Send-IT/actions/workflows/ci.yml)

# Send-IT
SendIT is a courier service that helps users deliver parcels to different destinations. SendIT provides courier quotes based on weight categories.

This project was built as part of a software engineering bootcamp.

## Features
* There are two types of users: admin and regular user.
* Users can Register if they have no account or login otherwise.
* Users can create a new parcel delivery order by adding the required fields.
* Users can change the destination of their parcels.
* Users can cancel a parcel delivery order.
* Users can see a list of delivery orders they have made if they have made any.
* Admin can change the status of a delivery order.
* Admin can change the location of a parcel delivery order.

## Technologies Used
* Nodejs: an open-source server framework that allows you to run JavaScript on the server.
* Postgresql: open source object-relational database system

## Link to GitHub pages

https://princesso.github.io/Send-IT/UI/index.html

## API endpoints

* View all parcel delivery orders: /api/v1/parcels
* View one parcel delivery order: /api/v1/parcels/<id>
* Cancel a parcel delivery order: /api/v1/parcels/<id>/cancel
* View all users:                 /api/v1/users
* View a single user:             /api/v1/users/<id>
* View parcels belonging to user: /api/v1/users/<id>/parcels


## Architecture

The API is organised in layers. Each layer only talks to the one below it:

```text
HTTP request
  -> routes            server/routes          URL mapping, JSON parsing, auth and admin guards
  -> controllers       server/controllers     read the request, call a service, shape the response
  -> services          server/services        business rules and validation
  -> repositories      server/repositories    parameterised SQL for one table each
  -> PostgreSQL        server/db              pg connection pool and schema creation
```

```text
server/
  app.js               builds the Express app (no side effects, imported by tests)
  server.js            process entry point: validates config, creates tables, starts listening, shuts down cleanly
  config/              loads and validates environment variables in one place
  db/                  connection pool (index.js) and table creation (schema.js)
  routes/              auth.js, parcels.js, users.js
  controllers/         thin async request handlers
  services/            auth, parcels, users and the email mailer
  repositories/        data access for users and parcels
  middleware/          JWT authentication, admin guard, id validation, rate limiting, error handling
  helpers/             password hashing, JWTs and input validation
  errors/              HttpError, which maps an error to an HTTP status
  test/                Mocha + Chai tests and the database seed helper
```

Practices used:

* **Separation of concerns**: routes, controllers, services and repositories each have one job.
* **Configuration through the environment**: every setting is read and checked in `server/config`, and the server refuses to start if `DATABASE_URL` or `SECRET` is missing.
* **Centralised error handling**: handlers are wrapped so rejected promises reach one error handler, which returns JSON and never leaks stack traces or database errors.
* **Async/await throughout**, instead of nested promise chains.
* **Automated checks**: lint, build and tests run in GitHub Actions on Node.js 22 and 24 against a PostgreSQL service.

## Security

* **SQL injection**: every query is parameterised; user input is never concatenated into SQL.
* **Passwords**: hashed with bcrypt (cost 12 by default, `BCRYPT_ROUNDS`), and password hashes are never returned by the API.
* **Authentication**: JWTs are signed and verified with HS256 only, expire after 1 day by default (`JWT_EXPIRES_IN`), and are accepted only in the `Authorization: Bearer <token>` header. The user is loaded from the database on every request, so deleted accounts and revoked admins lose access immediately.
* **Authorisation**: users can only see, cancel or reroute their own parcels. Admin-only routes (all `/api/v1/users` routes, changing a parcel's status or current location) are guarded and return 403 for other users.
* **Login**: a failed login always returns the same 401 response, so it cannot be used to find out which emails are registered.
* **Brute force**: signup and login are rate-limited per IP (20 requests per 15 minutes by default).
* **Input validation**: ids must be positive integers, passwords must be 8 to 72 characters, field lengths match the database columns, and weight must be a positive number.
* **HTTP hardening**: [helmet](https://helmetjs.github.io/) security headers, the `X-Powered-By` header removed, request bodies limited to 100kb, and allowed CORS origins configurable with `CORS_ORIGINS`.
* **Secrets**: keep secrets in `.env` (see `.env.example`), never commit them.

## Getting started

### Prerequisites

* Node.js 22 or newer (the repo includes an `.nvmrc`, so `nvm use` picks the right version)
* PostgreSQL

### Setup

1. Clone the repository:

   ```bash
   git clone https://github.com/Princesso/Send-IT.git
   cd Send-IT
   ```

2. Install dependencies:

   ```bash
   npm ci
   ```

3. Create a `.env` file in the project root (copy `.env.example`):

   ```bash
   DATABASE_URL=postgres://<user>:<password>@localhost:5432/sendit
   SECRET=<any-long-random-string>   # used to sign JWTs
   # Optional: email the parcel owner when an admin changes a parcel status.
   # Both must be set, and MAIL_FROM must be a verified SendGrid sender.
   SENDGRID_API_KEY=<your-sendgrid-api-key>
   MAIL_FROM=Send-IT <no-reply@example.com>
   ```

   The `users` and `parcels` tables are created automatically when the server starts.

4. Start the API server (defaults to port 4000, override with `PORT`):

   ```bash
   npm start
   ```

5. Open the pages in the `UI` directory to view the frontend.

### Other scripts

* `npm run build` compiles the server to `dist/`, and `npm run start:prod` runs the compiled build.
* `npm test` runs the Mocha test suite. It needs `DATABASE_URL` and `SECRET` to be set, and seeds its own test users.
* `npm run test:coverage` runs the tests with coverage (c8).
* `npm run lint` checks the code with ESLint.
* `npm run dev` starts the webpack dev server for the React frontend in `src/`.

## Author

* **Princess Egbuna** - https://github.com/princesso

## Acknowledgments

* The inspiration behind this project is the Andela community
