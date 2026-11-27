# Transportayo Backend Prototype — Technical Documentation

## Cover

**Course:** ITEC 116 — IT Elective 4 (Systems Integration and Architecture 2)  
**Project:** Transportayo — Web-Based Ride Booking and Transportation Assistance System Backend Prototype  
**Student:** Adriane Rellosa (confirm exact school cover-page requirements)  
**Repository:** https://github.com/RellosaAdriane/Transpo  
**Video:** [Add recording link after recording]

## Contents

1. Project overview and scope
2. System analysis and architecture
3. Database design
4. API and security design
5. Implementation and testing
6. Conclusion and limitations
7. References and appendix

## 1. Project overview

Transportayo is a backend prototype for passenger ride requests, driver acceptance, vehicle records, and trip lifecycle management. The GitHub source at the start of this work had no application source, schema, or requirements beyond a one-line README. The design documented here follows the supplied complete backend brief; scanned lab PDFs could not be text-extracted, so no unverified lab-specific rule is attributed to them.

## 2. Architecture

```mermaid
flowchart LR
  Client[Postman / client] -->|HTTP JSON + Bearer JWT| Controller[NestJS controller]
  Controller -->|DTO validated request| Guard[JWT and role guards]
  Guard --> Service[Application service]
  Service --> Repo[TypeORM repositories]
  Repo --> DB[(MySQL)]
  DB --> Repo --> Service --> Controller --> Client
```

Controllers map REST routes, DTOs validate request bodies, guards verify JWT and roles, services enforce ownership and ride rules, and TypeORM persists entities. Swagger UI is served at `/api/docs`.

## 3. Database design

```mermaid
erDiagram
  USERS ||--o{ VEHICLES : owns
  USERS ||--o{ RIDES : requests
  USERS o|--o{ RIDES : drives
  VEHICLES o|--o{ RIDES : used_for
  RIDES ||--o| PAYMENTS : records
  USERS { int id PK string name string email UK string password_hash enum role boolean available }
  VEHICLES { int id PK string plate UK string make string model int year int owner_id FK }
  RIDES { int id PK int passenger_id FK int driver_id FK string pickup string destination decimal fare enum status }
  PAYMENTS { int id PK int ride_id FK decimal amount enum method enum status datetime payment_datetime }
```

User emails and vehicle plates are unique. Foreign keys restrict deleting accounts referenced by operational records. Ride status and creation time are indexed. Schema changes use TypeORM migrations, with `synchronize:false`. See `transportayo.sql` and `src/migrations`.

## 4. API and security

The API has 27 distinct method/route combinations; the full path, access, inputs, and intended status are in `API_INVENTORY.md`. Authentication uses bcryptjs password hashing and a signed JWT with a configurable secret and expiration. Password hashes are not selected by default. Drivers and passengers can access their own records and rides; admins have broader access. Admin provisioning is intentionally outside public registration. The account table uses role-specific fields (`phone`, `license_number`) for customer/driver accounts, while the domain also models vehicles, rides, and ride payments.

```mermaid
sequenceDiagram
  participant P as Postman
  participant A as NestJS API
  participant U as MySQL users
  P->>A: POST /api/auth/login (email, password)
  A->>U: Load account and hidden hash
  U-->>A: Account + password hash
  A->>A: Compare hash and sign expiring JWT
  A-->>P: 200 access_token + safe profile
  P->>A: Protected request with Bearer token
  A->>A: Verify token; apply role/ownership checks
```

Ride progression: requested → accepted → in_progress → completed; cancellation is allowed from requested, accepted, and in_progress. Acceptance locks the ride and driver in a transaction, preventing two concurrent acceptances from winning the same request. Invalid transitions conflict with HTTP 409.

## 5. Implementation and testing

Source layout and setup instructions are in the root README. Build verification and startup with a local MySQL connection passed; Swagger returned HTTP 200, and the profile route rejected a missing token with HTTP 401. The local database already contains the four domain tables, so the initial migration was not run against it. Record-backed API operations, full auth, ownership, ride/payment lifecycle, concurrency, SQL import, and Postman execution remain unverified. `TESTING_REPORT.md` records the current results and safe follow-up steps. Do not present unexecuted API cases as test results.

## 6. Conclusion and limitations

The repository now contains a buildable NestJS backend design, TypeORM entities and migration, REST resources, auth, Postman files, and submission documentation. The system has not achieved technical completion under the supplied definition of done because DB-backed tests and endpoint tests are blocked. Fare is set by administrators and payment is recorded as a ledger; external gateway processing, mapping, notifications, and live GPS are not included. Lab Activity 4's entity sketch informed the vehicle/ride/payment model, and Activity 6 informed the JWT, ownership, and role controls. Confirm final field and role choices against the original instructor rubric.

## 7. References

- NestJS documentation: https://docs.nestjs.com/
- TypeORM documentation: https://typeorm.io/
- MySQL documentation: https://dev.mysql.com/doc/
- Postman Learning Center: https://learning.postman.com/

## Appendix

- API inventory: `API_INVENTORY.md`
- Test report: `TESTING_REPORT.md`
- Compliance checklist: `COMPLIANCE_CHECKLIST.md`
- GitHub: https://github.com/RellosaAdriane/Transpo
- Video recording: pending student recording
