# Testing report

Date: 2026-11-27 (Asia/Manila)

## Executed

- `npm install`: completed. Removed unused CLI scaffolding dependency; `npm audit` and `npm audit --omit=dev` both report 0 vulnerabilities.
- `npm run build`: passed.
- `npm test`: 2 unit tests passed (DTO validation and bcryptjs hash behavior).
- `npm run test:e2e`: 3 HTTP tests passed with mocked service (auth route success and validation); these do not prove database behavior.
- `npm run lint`: passed.
- `mysqladmin -u root ping`: failed to connect to localhost (10061); MySQL client exists at `C:\xampp\mysql\bin`, server not running.

## Not executed / blocked

No MySQL instance was running and no test database credentials were supplied. Therefore migrations, app startup with DB, REST endpoint behavior, actual auth, ownership enforcement, CRUD persistence, transaction/concurrency handling, SQL import, Postman/Newman, and database consistency checks were not run. No pass count is claimed for those checks. Postman CLI/Newman availability was not established.

## Local verification steps

1. Create an empty development database and configure `.env` from `.env.example`.
2. Run `npm run migration:run`, then `npm run build` and `npm run start:dev`.
3. Import the collection and environment into Postman; register a passenger and a driver, log in as each, and set separate tokens. Provision an admin only in a controlled development database.
4. Exercise the endpoint inventory, including missing token, wrong role, invalid DTO, duplicate email/plate, missing ID, foreign ownership, ride acceptance races, invalid transitions, and final driver availability.
5. Import `transportayo.sql` into a fresh test database to verify the export independently.

Record actual responses and outcomes here before claiming database/API tests passed.
