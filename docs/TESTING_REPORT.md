# Testing report

Date: 2026-11-27 (Asia/Manila)

## Executed

- `npm install`: completed. Removed unused CLI scaffolding dependency; `npm audit` and `npm audit --omit=dev` both report 0 vulnerabilities.
- `npm run build`: passed.
- `npm test`: 2 unit tests passed (DTO validation and bcryptjs hash behavior).
- `npm run test:e2e`: 3 HTTP tests passed with mocked service (auth route success and validation); these do not prove database behavior.
- `npm run lint`: passed.
- `npm audit`: 0 vulnerabilities.
- `npm run start:dev`: starts successfully with a local `.env`, connects to the configured MySQL database, and maps all 27 API route pairs. Port 3000 was already occupied, so the app was started on port 3001.
- `GET http://localhost:3001/api/docs`: HTTP 200.
- `GET http://localhost:3001/api/auth/profile` without a token: HTTP 401.
- Read-only `SHOW TABLES IN transportayo`: `users`, `vehicles`, `rides`, and `payments` exist.
- Direct HTTP demo flow returned the expected status codes for passenger/driver/admin login, driver vehicle create/read/update/delete, admin user create/read/update/delete, driver availability, ride request/fare/accept/start/complete, passenger payment creation, admin payment status update, and admin deletion of a separate pending ride. `POST /rides/:id/accept` returned 201 (Nest POST default), and the Postman request was corrected to expect 201.
- Demo accounts created locally: passenger and driver via `/api/auth/register`, administrator via the `seed:demo` script. Credentials are fake `example.test` demo values documented in `POSTMAN_DEMO_GUIDE.md`.

## Not executed / blocked

The application database connection is verified, but the existing database already has four domain tables and its migration history/schema contents have not been checked. Migration execution was deliberately skipped to avoid colliding with existing tables or data. Registration/login with real DB records, ownership enforcement, CRUD persistence, ride/payment lifecycle, transactions/concurrency, SQL import, and Postman/Newman remain unverified. No pass count is claimed for those checks. Postman CLI/Newman availability was not established.

## Local verification steps

1. Review the existing schema and back it up; compare it with `transportayo.sql` and the TypeORM migration before deciding whether to use it or create a separate empty development database.
2. Configure `.env` from `.env.example` with a private `JWT_SECRET` and the correct database credentials.
3. On a dedicated empty database only, run `npm run migration:run`, then `npm run build` and `npm run start:dev`.
3. Import the collection and environment into Postman; register a passenger and a driver, log in as each, and set separate tokens. Provision an admin only in a controlled development database.
4. Exercise the endpoint inventory, including missing token, wrong role, invalid DTO, duplicate email/plate, missing ID, foreign ownership, ride acceptance races, invalid transitions, and final driver availability.
5. Import `transportayo.sql` into a fresh test database to verify the export independently.

Record actual responses and outcomes here before claiming database/API tests passed.
