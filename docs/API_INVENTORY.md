# API endpoint inventory

There are 27 implemented method/route pairs. All routes use `/api` prefix. Bearer JWT is required except register and login. `id` is a positive integer. JSON bodies use the DTO names shown. Build registration was verified; DB-backed HTTP status results remain untested because no MySQL server was running.

| # | Method + route | Module | Description | Auth / role | Body / parameters | Intended success |
|---|---|---|---|---|---|---|
| 1 | POST `/api/auth/register` | Auth | Register passenger or driver | Public | `name,email,password,role?,phone?,licenseNumber?` (licence required for drivers) | 201 safe user |
| 2 | POST `/api/auth/login` | Auth | Verify password and issue JWT | Public | `email,password` | 200 token and safe user |
| 3 | GET `/api/auth/profile` | Auth | Current account | Any authenticated | — | 200 user |
| 4 | POST `/api/users` | Users | Admin creates account | Admin | `name,email,password,role?` | 201 user |
| 5 | GET `/api/users` | Users | List accounts | Admin | — | 200 array |
| 6 | GET `/api/users/:id` | Users | Read own/admin account | Owner or admin | `id` | 200 user |
| 7 | PUT `/api/users/:id` | Users | Update own/admin account | Owner or admin | `id`; optional `name,email,password,role,available` | 200 user |
| 8 | DELETE `/api/users/:id` | Users | Remove unlinked account | Admin | `id` | 204; 409 if linked |
| 9 | POST `/api/vehicles` | Vehicles | Register vehicle | Driver or admin | `plate,make,model,year,ownerId?` | 201 vehicle |
| 10 | GET `/api/vehicles` | Vehicles | List vehicles | Admin | — | 200 array |
| 11 | GET `/api/vehicles/:id` | Vehicles | Read owned vehicle | Owner or admin | `id` | 200 vehicle |
| 12 | PATCH `/api/vehicles/:id` | Vehicles | Update vehicle | Owner or admin | `id`; optional `plate,make,model,year` | 200 vehicle |
| 13 | DELETE `/api/vehicles/:id` | Vehicles | Delete owned vehicle | Owner or admin | `id` | 204 |
| 14 | POST `/api/rides` | Rides | Passenger requests trip | Passenger | `pickup,destination` | 201 requested ride |
| 15 | GET `/api/rides` | Rides | List visible rides | Authenticated | — | 200 array |
| 16 | GET `/api/rides/history` | Rides | Read own ride history | Authenticated | — | 200 array |
| 17 | GET `/api/rides/:id` | Rides | Read ride | Participant/admin | `id` | 200 ride |
| 18 | POST `/api/rides/:id/accept` | Rides | Driver accepts requested ride | Available driver | `id` | 201 ride; 409 on race/state conflict |
| 19 | PATCH `/api/rides/:id/status` | Rides | Cancel, start, or complete | Participant/admin with state rules | `id`; `{status}` | 200 ride; 409 invalid transition |
| 20 | DELETE `/api/rides/:id` | Rides | Delete inactive ride | Admin | `id` | 204; 409 active ride |
| 21 | PATCH `/api/drivers/availability` | Drivers | Set availability | Driver | `{available}` | 200 user; 409 active ride prevents offline |
| 22 | PATCH `/api/rides/:id/fare` | Rides | Set fare before acceptance | Admin | `id`; `{fare}` | 200 ride; 409 if accepted |
| 23 | POST `/api/payments` | Payments | Submit payment for completed ride | Passenger owner | `{rideId,amount,method}` (`cash`, `card`, `gcash`) | 201 payment; 409 duplicate/mismatched fare |
| 24 | GET `/api/payments` | Payments | List visible payment records | Authenticated | — | 200 array |
| 25 | GET `/api/payments/:id` | Payments | Read payment | Ride participant/admin | `id` | 200 payment |
| 26 | PATCH `/api/payments/:id/status` | Payments | Record payment outcome/refund | Admin | `id`; `{status: paid|failed|refunded}` (refund only after paid) | 200 payment |
| 27 | DELETE `/api/payments/:id` | Payments | Delete pending/failed payment | Admin | `id` | 204; 409 paid/refunded payment retained |

Common errors: 400 DTO validation, 401 missing/invalid/expired JWT, 403 role or ownership failure, 404 missing row, 409 unique/business conflict. Unexpected errors use Nest defaults. Expected status descriptions are implementation intent and must be verified against a live database before academic submission.

