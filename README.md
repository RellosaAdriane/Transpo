# Transportayo

Transportayo is a REST backend prototype for the **Web-Based Ride Booking and Transportation Assistance System**. This repository began with only an initial commit and a one-line README, so the backend was created to satisfy the supplied project brief. The scanned lab PDFs establish a customer/driver/vehicle/ride/payment model and JWT role/ownership requirements; the implementation follows these ideas while using a shared account table with passenger and driver roles. Since the scans have no text layer, confirm the details against the originals before submission.

## Features

- NestJS 12, TypeScript, TypeORM, and MySQL 8 / compatible MariaDB.
- Passenger and driver registration, bcrypt-compatible password hashing (bcryptjs), JWT login, and a protected profile endpoint.
- User, vehicle, and ride resources with validation, role checks, ownership checks, safe foreign keys, and conflict responses.
- Payment records, fare setting by administrators, and payment state controls for completed rides.
- Ride request, transactional driver acceptance, start, completion, cancellation, driver availability, and history.
- OpenAPI UI at `/api/docs`.
- TypeORM migration, SQL schema export, Postman collection/environment, and submission documentation.

## Requirements

- Node.js 20 or later and npm.
- MySQL 8 / MariaDB, with a database and account available to the application.
- Postman (optional; import the included collection).

## Setup

```powershell
npm install
Copy-Item .env.example .env
```

Set `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, and `DB_NAME` in `.env`. Set `JWT_SECRET` to a private random value of at least 32 characters. Create the empty database first, then apply the migration:

```sql
CREATE DATABASE transportayo CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

```powershell
npm run migration:run
npm run build
npm run start:dev
```

The server listens on `http://localhost:3000` by default. API routes have `/api` prefix. Swagger UI is at `http://localhost:3000/api/docs`. Migrations are run explicitly; `synchronize` is disabled. To apply migrations on startup in a local environment, set `RUN_MIGRATIONS=true`.

## Authentication and authorization

Register using `POST /api/auth/register` with `name`, `email`, `password` (8–72 characters), optional `role` (`passenger` or `driver`), and `licenseNumber` for drivers. Administrator registration is intentionally disabled; provision admin accounts out of band. Log in at `POST /api/auth/login`, then pass `Authorization: Bearer <access_token>`. The token expires after `JWT_EXPIRES_IN` (default one hour). Password hashes are omitted from reads and responses.

## API endpoint inventory

| # | Method | Route | Access | Purpose |
|---|---|---|---|---|
| 1 | POST | `/api/auth/register` | Public | Register passenger or driver |
| 2 | POST | `/api/auth/login` | Public | Issue JWT |
| 3 | GET | `/api/auth/profile` | Authenticated | Current account |
| 4 | POST | `/api/users` | Admin | Create account |
| 5 | GET | `/api/users` | Admin | List accounts |
| 6 | GET | `/api/users/:id` | Owner or admin | Read account |
| 7 | PUT | `/api/users/:id` | Owner or admin | Update account |
| 8 | DELETE | `/api/users/:id` | Admin | Delete unlinked account |
| 9 | POST | `/api/vehicles` | Driver or admin | Register vehicle |
| 10 | GET | `/api/vehicles` | Admin | List vehicles |
| 11 | GET | `/api/vehicles/:id` | Owner or admin | Read vehicle |
| 12 | PATCH | `/api/vehicles/:id` | Owner or admin | Update vehicle |
| 13 | DELETE | `/api/vehicles/:id` | Owner or admin | Delete vehicle |
| 14 | POST | `/api/rides` | Passenger | Request ride |
| 15 | GET | `/api/rides` | Authenticated | List own rides (admin sees all) |
| 16 | GET | `/api/rides/history` | Authenticated | Ride history |
| 17 | GET | `/api/rides/:id` | Participant or admin | Read ride |
| 18 | POST | `/api/rides/:id/accept` | Available driver | Accept requested ride |
| 19 | PATCH | `/api/rides/:id/status` | Participant or admin | Cancel/start/complete ride |
| 20 | DELETE | `/api/rides/:id` | Admin | Delete inactive ride |
| 21 | PATCH | `/api/drivers/availability` | Driver | Update availability |
| 22 | PATCH | `/api/rides/:id/fare` | Admin | Set fare before acceptance |
| 23 | POST | `/api/payments` | Passenger | Submit payment for own completed ride |
| 24 | GET | `/api/payments` | Authenticated | List own payments (admin sees all) |
| 25 | GET | `/api/payments/:id` | Ride participant or admin | Read payment |
| 26 | PATCH | `/api/payments/:id/status` | Admin | Mark pending payment paid/failed |
| 27 | DELETE | `/api/payments/:id` | Admin | Delete unpaid/failed payment |

### Ride states

```mermaid
stateDiagram-v2
  [*] --> requested
  requested --> accepted: available driver accepts
  requested --> cancelled: passenger cancels
  accepted --> in_progress: assigned driver starts
  accepted --> cancelled: passenger or driver cancels
  in_progress --> completed: assigned driver completes
  in_progress --> cancelled: participant cancels
```

An accepted ride sets the driver unavailable. Completing or cancelling an assigned ride makes the driver available again. Ride acceptance is protected by database transactions and row locks. Active rides cannot be deleted.

## Database

Entities: `users`, `vehicles`, `rides`, and `payments`. User accounts carry a passenger or driver role and the matching contact/licence fields from the lab design. This shared account table differs from the separate Customer and Driver tables drawn in the lab ERD; it lets one JWT identity cover both roles cleanly. Password hashes are selected only explicitly. Vehicle plates and user emails/licences are unique. Rides retain a vehicle when accepted; payments reference their ride. Foreign keys restrict deleting users with linked rides/vehicles. The schema is in `transportayo.sql`; migration source is `src/migrations/1710000000000-InitialSchema.ts`. Import the SQL export only into a dedicated empty database. It creates tables and does not drop existing tables.

## Postman

Import `Transportayo.postman_collection.json` and `Transportayo.postman_environment.json`, select the local environment, and register demo-only `example.test` accounts. Driver registration requires `licenseNumber`. The login request stores a passenger token. Set `driverToken` and `adminToken` manually using separately logged in role accounts before calling driver/admin routes. The collection covers all 27 API method/route pairs plus a second registration example; token and admin actions need separate role tokens.

## Tests and current verification

`npm run build`, `npm test` (2 unit tests), `npm run test:e2e` (3 HTTP tests using a mocked service), and `npm run lint` passed. No MySQL server was running and no database credentials were provided, so migration execution, database-backed endpoint integration, persistence, full lifecycle, Newman/Postman execution, and SQL import were not verified. Use the Postman collection against a dedicated development database for those checks. Do not report those checks as passed until executed.

## Directory map

```text
src/                 NestJS controllers, service, entities, auth, DTOs
src/migrations/      TypeORM migration
docs/                API, report, presentation, demo script, compliance checklist
transportayo.sql     Schema export
Transportayo.postman_collection.json
Transportayo.postman_environment.json
```

## Limitations

- The repository started empty; there is no existing legacy application to preserve.
- Fare calculation is not automatic; an administrator sets fare before acceptance. Payment is a ledger prototype and does not charge an external gateway. Maps/geocoding, notifications, and live location are outside this prototype.
- Admin creation requires controlled database provisioning; no seed admin password is committed.
- A running configured MySQL instance is required before startup, API, and database behavior can be verified.
- Business rules are a reasonable prototype definition because the source repo and scans provide no searchable schema/lifecycle text.
